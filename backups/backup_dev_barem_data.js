#!/usr/bin/env node

/**
 * 🛡️ SAFE BACKUP SCRIPT - READ ONLY! 🛡️
 * 
 * This script ONLY READS from development database.
 * It NEVER writes, deletes, or modifies ANYTHING.
 * 
 * Usage: node backup_dev_barem_data.js
 * 
 * This script will:
 * 1. ONLY READ complete barem data from development
 * 2. Save it to local SQL files as backup
 * 3. NEVER touch the development database
 */

import { createClient } from '@supabase/supabase-js';
import { writeFileSync } from 'fs';

// Configuration - DEVELOPMENT ONLY (READ-ONLY)
const DEV_PROJECT_ID = process.env.SUPABASE_DEV_PROJECT_REF || '<your-dev-project-ref>';
const DEV_URL = `https://${DEV_PROJECT_ID}.supabase.co`;

// Only need development service key for READ operations
const DEV_SERVICE_KEY = process.env.SUPABASE_DEV_SERVICE_KEY;

if (!DEV_SERVICE_KEY) {
  console.error('❌ Missing development service key!');
  console.error('Set SUPABASE_DEV_SERVICE_KEY environment variable');
  console.error('export SUPABASE_DEV_SERVICE_KEY="your_dev_key"');
  process.exit(1);
}

// Initialize READ-ONLY client
const devClient = createClient(DEV_URL, DEV_SERVICE_KEY);

const BAREM_TABLES = [
  'barem_general',
  'barem_gent_gran', 
  'barem_discapacitat_intellectual',
  'barem_altres_collectius'
];

async function backupDevBaremData() {
  console.log('🛡️ SAFE BACKUP: Reading development barem data...\n');
  console.log('⚠️  This script is READ-ONLY - no data will be modified!\n');

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  let allBackupSQL = [
    '-- ========================================',
    '-- DEVELOPMENT BAREM DATA BACKUP',
    `-- Created: ${new Date().toISOString()}`,
    `-- Source: Development Database (${DEV_PROJECT_ID})`,
    '-- ========================================\n'
  ];

  for (const table of BAREM_TABLES) {
    try {
      console.log(`📊 Reading ${table}...`);
      
      // 1. Get total count (READ-ONLY)
      const { count: totalCount, error: countError } = await devClient
        .from(table)
        .select('*', { count: 'exact', head: true });
        
      if (countError) {
        throw new Error(`Error counting ${table}: ${countError.message}`);
      }
      
      console.log(`   📈 Found ${totalCount} rows`);
      
      // 2. Export data in batches (READ-ONLY)
      let allData = [];
      const batchSize = 1000;
      
      for (let offset = 0; offset < totalCount; offset += batchSize) {
        const { data: batchData, error: exportError } = await devClient
          .from(table)
          .select('dimension, direct_score, standard_score, percentile')
          .range(offset, offset + batchSize - 1)
          .order('dimension, direct_score');
          
        if (exportError) {
          throw new Error(`Error reading ${table} batch: ${exportError.message}`);
        }
        
        allData = allData.concat(batchData);
        console.log(`   📥 Read ${allData.length}/${totalCount} rows`);
      }
      
      // 3. Generate SQL for this table
      const tableSQL = [
        `\n-- ========================================`,
        `-- Table: ${table} (${allData.length} rows)`,
        `-- ========================================`,
        `\n-- Clear and insert data for ${table}`,
        `DELETE FROM ${table};`,
        `\nINSERT INTO ${table} (dimension, direct_score, standard_score, percentile) VALUES`
      ];
      
      const valueLines = allData.map(row => 
        `  ('${row.dimension}', ${row.direct_score}, ${row.standard_score}, ${row.percentile})`
      );
      
      tableSQL.push(valueLines.join(',\n'));
      tableSQL.push('ON CONFLICT DO NOTHING;\n');
      
      // Add to complete backup
      allBackupSQL = allBackupSQL.concat(tableSQL);
      
      console.log(`   ✅ ${table} backed up: ${allData.length} rows\n`);
      
    } catch (error) {
      console.error(`❌ Error backing up ${table}:`, error.message);
      throw error;
    }
  }
  
  // 4. Save backup files
  const backupFileName = `backup_dev_barem_complete_${timestamp}.sql`;
  const backupContent = allBackupSQL.join('\n');
  
  try {
    writeFileSync(backupFileName, backupContent);
    console.log('🎉 Backup completed successfully!');
    console.log(`📁 Backup saved to: ${backupFileName}`);
    console.log(`📊 File size: ${(backupContent.length / 1024).toFixed(2)} KB`);
    
    // Summary
    console.log('\n📋 Backup Summary:');
    for (const table of BAREM_TABLES) {
      const { count } = await devClient
        .from(table)
        .select('*', { count: 'exact', head: true });
      console.log(`   ${table}: ${count} rows`);
    }
    
    console.log('\n🛡️ Development database was NOT modified in any way!');
    console.log('✅ Your complete barem data is now safely backed up locally.');
    
  } catch (error) {
    console.error('❌ Error saving backup file:', error.message);
    throw error;
  }
}

// Run the backup
backupDevBaremData().catch(error => {
  console.error('💥 Backup failed:', error);
  process.exit(1);
}); 