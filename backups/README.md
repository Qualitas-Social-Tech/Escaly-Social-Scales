# 🛡️ Barem Data Backups

This directory contains backup files for the barem scoring data, which are critical reference datasets for psychological assessments.

## 📁 Files

### `backup_dev_barem_complete_2025-07-22T10-37-36-649Z.sql`
- **Purpose**: Complete backup of all barem data from development database
- **Created**: 2025-07-22 at 10:37:36 UTC
- **Size**: 35KB (912 lines)
- **Content**: INSERT statements for all 4 barem tables with complete datasets
- **Tables included**:
  - `barem_general` (215 rows)
  - `barem_gent_gran` (215 rows) 
  - `barem_discapacitat_intellectual` (215 rows)
  - `barem_altres_collectius` (217 rows)

### `backup_dev_barem_data.js`
- **Purpose**: Node.js script to create read-only backups of barem data
- **Usage**: `npm run backup:dev:barem`
- **Safety**: 100% read-only, never modifies any database
- **Output**: Creates timestamped SQL backup files

## 🔧 Usage

### Create a New Backup
```bash
# From project root
npm run backup:dev:barem
```

### Restore from Backup (if needed)
```bash
# Run the SQL file against your target database
# Make sure to link to the correct Supabase project first
npx supabase link --project-ref your-project-id

# Apply the backup (be careful - this will replace existing data)
psql "$(npx supabase status | grep 'DB URL' | cut -d: -f2-)" < backups/backup_dev_barem_complete_2025-07-22T10-37-36-649Z.sql
```

## ⚠️ Important Notes

- **Critical Data**: These barem datasets are essential for score calculations
- **Development Source**: This backup was taken from the development database which contained the complete, original datasets
- **Production Reference**: Use this backup if production barem data ever needs restoration
- **Regular Backups**: Consider creating new backups before major database changes

## 🔒 Security

- Keep these files secure - they contain scoring algorithms
- Do not commit to public repositories
- Ensure proper access controls if sharing 