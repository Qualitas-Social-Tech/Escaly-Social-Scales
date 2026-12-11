import React, { useState, useRef, useEffect } from 'react';
import { FileText } from 'lucide-react';
import { useLanguage } from '../../lib/i18n/LanguageContext';
import { BlobProvider } from '@react-pdf/renderer';
import html2canvas from 'html2canvas';
import type { ScaleDimension, ScaleQuestion } from '../../lib/supabase';
import type { DimensionScores } from '../../lib/types';
import { translations } from '../../lib/i18n/translations';
import { supabase } from '../../lib/supabase';
import type { UserProfile } from '../../lib/supabase';

import { ExportPdfModal, ExportPdfOptions } from './ExportPdfModal';
import { AssessmentPdf } from './AssessmentPdf';

interface PdfExportButtonProps {
  beneficiary: {
    name: string;
    birthdate?: string | null;
    address?: string | null;
    city?: string | null;
    postal_code?: string | null;
    phone?: string | null;
    email?: string | null;
  } | null;
  userEmail: string; 
  dimensions: ScaleDimension[];
  questions: ScaleQuestion[];
  answers: Record<number, number>;
  dimensionScores: DimensionScores;
  baremType: string;
  chartRef: React.RefObject<HTMLDivElement>;
  isComplete: boolean;
  isSaving?: boolean;
}

// Create a separate component to handle PDF blobs
function PdfBlobHandler({ 
  blob, 
  loading, 
  error, 
  onDownload, 
  onError 
}: { 
  blob: Blob | null; 
  loading: boolean; 
  error: Error | null; 
  onDownload: (blob: Blob) => void;
  onError: () => void;
}) {
  useEffect(() => {
    if (blob && !loading && !error) {
      onDownload(blob);
    }
    
    if (error) {
      onError();
    }
  }, [blob, loading, error, onDownload, onError]);

  return null;
}

export function PdfExportButton({
  beneficiary,
  userEmail,
  dimensions,
  questions,
  answers,
  dimensionScores,
  baremType,
  chartRef,
  isComplete,
  isSaving = false,
}: PdfExportButtonProps) {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [exportOptions, setExportOptions] = useState<ExportPdfOptions | null>(null);
  const [chartImage, setChartImage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const downloadFlagRef = useRef(false);
  const [informantProfile, setInformantProfile] = useState<UserProfile | null>(null);

  // Fetch informant profile on mount
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      if (data) setInformantProfile(data as UserProfile);
    })();
  }, []);

  const captureChartImage = async () => {
    if (chartRef.current) {
      try {
        const canvas = await html2canvas(chartRef.current);
        return canvas.toDataURL('image/png');
      } catch (error) {
        console.error('Error capturing chart:', error);
        return null;
      }
    }
    return null;
  };

  const handleExportClick = async () => {
    setIsExporting(true);
    try {
      // Reset download flag
      downloadFlagRef.current = false;
      
      // Capture the spider graph as an image
      const spiderGraphImage = await captureChartImage();
      if (spiderGraphImage) {
        setChartImage(spiderGraphImage);
        
        // Open the modal for export options
        setIsModalOpen(true);
        // Reset exporting state
        setIsExporting(false);
      } else {
        console.error(t('pdf.error_capturing_chart'));
        setIsExporting(false);
      }
    } catch (error) {
      console.error('Error preparing PDF export:', error);
      setIsExporting(false);
    }
  };

  const handleExport = (options: ExportPdfOptions) => {
    // Ensure we're starting with a fresh download state
    downloadFlagRef.current = false;
    setIsDownloading(true);
    setExportOptions(options);
    setIsModalOpen(false);
  };

  const handleDownload = (blob: Blob) => {
    // Prevent duplicate downloads
    if (downloadFlagRef.current) return;
    
    // Set the flag to prevent duplicate downloads
    downloadFlagRef.current = true;
    
    // Create a URL for the blob
    const url = URL.createObjectURL(blob);
    
    // Get current date and time for filename
    const now = new Date();
    const date = now.toISOString().slice(0, 10); // YYYY-MM-DD
    const time = now.toTimeString().slice(0, 8).replace(/:/g, '-'); // HH-MM-SS
    
    // Create a temporary link element
    const link = document.createElement('a');
    link.href = url;
    link.download = `${beneficiary?.name || 'user'}_${date}_${time}.pdf`;
    
    // Append to the document, click it, and remove it
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(url);
    setIsDownloading(false);
    setExportOptions(null);
  };

  // Helper function to get translations for the selected language
  const getTranslationsForLanguage = (selectedLanguage: string) => {
    return translations[selectedLanguage as keyof typeof translations] || translations.ca;
  };

  return (
    <>
      <button
        onClick={handleExportClick}
        className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white 
          ${isComplete ? 'bg-primary hover:bg-primary-dark' : 'bg-gray-400 cursor-not-allowed'} 
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary`}
        disabled={!isComplete || isExporting || isDownloading || isSaving}
        title={!isComplete ? t('pdf.complete_assessment_first') : ''}
      >
        <FileText className="w-4 h-4 mr-2" />
        {isExporting ? t('pdf.exporting') : isDownloading ? t('pdf.downloading') : t('pdf.export_pdf')}
      </button>

      <ExportPdfModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onExport={handleExport}
        dimensions={dimensions}
      />

      {exportOptions && chartImage && (
        <BlobProvider
          document={
            <AssessmentPdf
              beneficiary={beneficiary}
              userEmail={userEmail}
              informantProfile={informantProfile}
              dimensions={dimensions.filter(d => {
                // Always convert IDs to string for consistent comparison
                const dimensionId = String(d.id);
                const isIncluded = exportOptions.includeDimensions.some(id => String(id) === dimensionId);
                return isIncluded;
              })}
              questions={questions.filter(q => {
                // Only include questions for selected dimensions
                const questionDimId = String(q.dimension_id);
                const isIncluded = exportOptions.includeDimensions.some(id => String(id) === questionDimId);
                return isIncluded;
              })}
              answers={answers}
              dimensionScores={dimensionScores}
              baremType={baremType}
              spiderGraphImageUrl={chartImage}
              options={{
                ...exportOptions,
                // Ensure includeDimensions are all strings
                includeDimensions: exportOptions.includeDimensions.map(id => String(id))
              }}
              translations={getTranslationsForLanguage(exportOptions.language)}
            />
          }
        >
          {({ blob, loading, error }) => (
            <PdfBlobHandler 
              blob={blob} 
              loading={loading} 
              error={error} 
              onDownload={(blobToDownload) => {
                if (!downloadFlagRef.current) {
                  handleDownload(blobToDownload);
                }
              }}
              onError={() => {
                setIsDownloading(false);
                downloadFlagRef.current = true;
              }}
            />
          )}
        </BlobProvider>
      )}
    </>
  );
} 