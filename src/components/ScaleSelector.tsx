import React, { useState, useEffect } from 'react';
import {
  Camera,
  Mic,
  Image,
  FileAudio,
  Trash2,
  Scale as ScaleIcon,
  Calendar,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Scale } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';

interface MediaFile {
  id: string;
  url: string;
  created_at: string;
}

interface ScaleSelectorProps {
  scales: Scale[];
  selectedScale: string;
  onSelectScale: (scaleId: string) => void;
  isNewScale?: boolean;
  assessmentId?: string;
  assessmentDate?: string;
  onAssessmentDateChange?: (date: string) => void;
}

export function ScaleSelector({
  scales,
  selectedScale,
  onSelectScale,
  isNewScale = false,
  assessmentId,
  assessmentDate,
  onAssessmentDateChange,
}: ScaleSelectorProps) {
  const { t } = useLanguage();
  const [images, setImages] = useState<MediaFile[]>([]);
  const [recordings, setRecordings] = useState<MediaFile[]>([]);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [isUploadImageButtonVisible, setIsUploadImageButtonVisible] =
    useState(true);
  const [isStartRecordingButtonVisible, setIsStartRecordingButtonVisible] =
    useState(true);

  // First, let's add state variables for tracking upload status
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  // Make "Upload image" and "Start recording" buttons visible when the component mounts
  // or when assessmentId changes
  useEffect(() => {
    setIsUploadImageButtonVisible(false);
    setIsStartRecordingButtonVisible(false);
  }, [assessmentId]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!selectedScale) return;

    // Check if assessmentId is defined
    if (!assessmentId) {
      console.error('Cannot upload image: assessmentId is undefined');
      setUploadStatus({
        message: 'Error: Cannot upload image without an assessment ID',
        type: 'error',
      });
      return;
    }

    try {
      setIsUploading(true);
      setUploadStatus({
        message: 'Pujant imatge...',
        type: 'info',
      });

      // Upload image to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('scale-images')
        .upload(`${Date.now()}-${file.name}`, file, {
          upsert: true,
          metadata: {
            owner: (await supabase.auth.getUser()).data.user?.id,
          },
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from('scale-images').getPublicUrl(data.path);

      // Save reference in database
      const { error: dbError } = await supabase.from('scale_images').insert({
        scale_id: selectedScale,
        image_url: publicUrl,
        assessment_id: assessmentId,
      });

      if (dbError) throw dbError;

      setUploadStatus({
        message: 'Imatge pujada correctament.',
        type: 'success',
      });
      loadMedia(); // Reload media after successful upload
    } catch (error) {
      console.error('Error uploading image:', error);
      setUploadStatus({
        message: 'Error pujant la imatge',
        type: 'error',
      });
    } finally {
      setIsUploading(false);
      // Clear status after a delay
      setTimeout(() => setUploadStatus(null), 3000);
    }
  };

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null
  );

  useEffect(() => {
    loadMedia();
  }, [selectedScale, assessmentId]);

  const loadMedia = async () => {
    try {
      if (!selectedScale || !assessmentId) return;

      // Load images - filter by both scale_id AND assessment_id
      const { data: imageData } = await supabase
        .from('scale_images')
        .select('id, image_url, created_at')
        .match({ 
          scale_id: selectedScale,
          assessment_id: assessmentId 
        })
        .order('created_at', { ascending: false });

      if (imageData) {
        setImages(
          imageData.map((img) => ({
            id: img.id,
            url: img.image_url,
            created_at: img.created_at === null ? '' : img.created_at,
          }))
        );
      }

      // Load recordings - filter by both scale_id AND assessment_id
      const { data: recordingData } = await supabase
        .from('scale_recordings')
        .select('id, recording_url, created_at')
        .match({
          scale_id: selectedScale,
          assessment_id: assessmentId
        })
        .order('created_at', { ascending: false });

      if (recordingData) {
        setRecordings(
          recordingData.map((rec) => ({
            id: rec.id,
            url: rec.recording_url,
            created_at: rec.created_at === null ? '' : rec.created_at,
          }))
        );
      }
    } catch (error) {
      console.error('Error loading media:', error);
    }
  };

  const handleDeleteMedia = async (id: string, type: 'image' | 'recording') => {
    try {
      setIsUploading(true);
      setUploadStatus({
        message: `Eliminant ${type === 'image' ? 'imatge' : 'gravació'}...`,
        type: 'info',
      });

      const table = type === 'image' ? 'scale_images' : 'scale_recordings';
      const { error } = await supabase.from(table).delete().eq('id', id);

      if (error) throw error;

      if (type === 'image') {
        setImages(images.filter((img) => img.id !== id));
      } else {
        setRecordings(recordings.filter((rec) => rec.id !== id));
      }

      setUploadStatus({
        message: `${
          type === 'image' ? 'Imatge' : 'Gravació'
        } eliminada correctament.`,
        type: 'success',
      });
    } catch (error) {
      console.error('Error deleting media:', error);
      setUploadStatus({
        message: 'Error eliminant el fitxer',
        type: 'error',
      });
    } finally {
      setIsUploading(false);
      // Clear status after a delay
      setTimeout(() => setUploadStatus(null), 3000);
    }
  };

  const startRecording = async () => {
    try {
      if (!selectedScale) return;

      // Check if assessmentId is defined
      if (!assessmentId) {
        console.error('Cannot start recording: assessmentId is undefined');
        setUploadStatus({
          message: 'Error: Cannot record audio without an assessment ID',
          type: 'error',
        });
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Check available MIME types
      const mimeTypes = [
        'audio/webm',
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];

      let selectedMimeType = '';
      for (const type of mimeTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          selectedMimeType = type;
          break;
        }
      }

      if (!selectedMimeType) {
        console.warn('No supported MIME types found, using default');
        selectedMimeType = 'audio/webm';
      }

      const recorder = new MediaRecorder(stream, {
        mimeType: selectedMimeType,
      });

      // Set up stop handler
      recorder.onstop = async () => {
        try {
          setIsUploading(true);
          setUploadStatus({
            message: 'Uploading audio...',
            type: 'info',
          });

          // Convert the recorded chunks to a Blob
          const audioChunks: Blob[] = [];
          recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunks.push(event.data);
            }
          };

          recorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: selectedMimeType });

            // Upload audio to Supabase Storage
            const fileName = `${Date.now()}-recording.${
              selectedMimeType.includes('webm') ? 'webm' : 'mp3'
            }`;

            const { data, error: uploadError } = await supabase.storage
              .from('scale-recordings')
              .upload(fileName, audioBlob, {
                upsert: true,
                contentType: selectedMimeType,
                metadata: {
                  owner: (await supabase.auth.getUser()).data.user?.id,
                },
              });

            if (uploadError) {
              console.error('Upload error:', uploadError);
              throw uploadError;
            }

            // Get public URL
            const {
              data: { publicUrl },
            } = supabase.storage.from('scale-recordings').getPublicUrl(data.path);

            // Save reference in database
            const { error: dbError } = await supabase
              .from('scale_recordings')
              .insert({
                scale_id: selectedScale,
                recording_url: publicUrl,
                assessment_id: assessmentId,
              });

            // Log the result
            if (dbError) {
              console.error('Database error:', dbError);
              throw dbError;
            }

            setUploadStatus({
              message: 'Audio saved successfully.',
              type: 'success',
            });
            loadMedia(); // Reload media after successful upload
          };

          // Request data every second during recording
          recorder.start(1000);
          setMediaRecorder(recorder);
          setIsRecording(true);
        } catch (error) {
          console.error('Error saving recording:', error);
          setUploadStatus({
            message: 'Error saving recording',
            type: 'error',
          });
        } finally {
          setIsUploading(false);
          // Clear status after a delay
          setTimeout(() => setUploadStatus(null), 3000);
        }
      };

      // Request data every second during recording
      recorder.start(1000);
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      setUploadStatus({
        message: 'Error starting recording',
        type: 'error',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
    }
  };

  const playRecording = (url: string) => {
    try {
      // If clicking the same audio that's currently playing, pause it
      if (playingAudio === url) {
        const audioElement = document.getElementById(url) as HTMLAudioElement;
        if (audioElement) {
          audioElement.pause();
          setPlayingAudio(null);
        }
        return;
      }

      // Stop any currently playing audio
      if (playingAudio) {
        const audioElement = document.getElementById(
          playingAudio
        ) as HTMLAudioElement;
        if (audioElement) {
          audioElement.pause();
          audioElement.currentTime = 0;
        }
      }

      // Create a new audio element programmatically
      const audioElement = document.getElementById(url) as HTMLAudioElement;
      if (audioElement) {
        // Make sure the audio is loaded
        audioElement.load();

        // Add event listeners for fallback only
        audioElement.onerror = (e) => {
          console.error('Audio error:', e);
          // Try to convert URL if needed
          const fixedUrl = url.replace('.webm', '.mp3');
          if (fixedUrl !== url) {
            audioElement.src = fixedUrl;
            audioElement.load();
          }
        };

        const playPromise = audioElement.play();

        // Handle play promise (required for some browsers)
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setPlayingAudio(url);
            })
            .catch((error) => {
              console.error('Error playing audio:', error);
              setPlayingAudio(null);
            });
        } else {
          setPlayingAudio(url);
        }

        // Reset playing state when audio ends
        audioElement.onended = () => {
          setPlayingAudio(null);
        };
      } else {
        console.error('Audio element not found:', url);
      }
    } catch (error) {
      console.error('Error in playRecording:', error);
      setPlayingAudio(null);
    }
  };

  return (
    <div className="mb-4">
      <div className="flex items-end gap-4">
        <div className="flex-1">
          <label
            htmlFor="scale"
            className="block text-base font-medium text-gray-700 mb-2 flex items-center gap-1"
          >
            <ScaleIcon className="h-5 w-5 text-primary" />
            {isNewScale ? t('assessment.select_scale') : t('assessment.scale')}
          </label>
          <div className="relative">
            <select
              id="scale"
              value={selectedScale}
              onChange={(e) => onSelectScale(e.target.value)}
              className={`select-lg w-full focus:ring-[#00D1B2] focus:border-[#00D1B2] ${
                !isNewScale ? 'opacity-75 cursor-not-allowed' : ''
              }`}
              disabled={!isNewScale}
            >
              {scales.map((scale) => (
                <option key={scale.id} value={scale.id}>
                  {scale.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Assessment Date Selector */}
        <div className="flex-shrink-0">
          <label
            htmlFor="assessment-date"
            className="block text-base font-medium text-gray-700 mb-2 flex items-center gap-1"
          >
            <Calendar className="h-5 w-5 text-primary" />
            {t('assessment.assessment_date')}
          </label>
          <div className="relative">
            <input
              id="assessment-date"
              type="date"
              value={assessmentDate || ''}
              onChange={(e) => onAssessmentDateChange?.(e.target.value)}
              className="select-lg focus:ring-[#00D1B2] focus:border-[#00D1B2] px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>
        
        <div className="flex gap-2">         

          {isUploadImageButtonVisible && (
            <label
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5 relative z-10`}
            >
              <Camera className="h-4 w-4 mr-2" />
              {t('assessment.upload_image')}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
          )}

          {isStartRecordingButtonVisible && (
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                !isRecording
                  ? 'bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5'
                  : 'bg-white text-red-600 hover:shadow'
              }`}
            >
              <Mic className="h-4 w-4 mr-2" />
              {isRecording ? t('assessment.stop_recording') : t('assessment.start_recording')}
            </button>
          )}
        </div>
      </div>
      <div className="mt-2 text-right p-2 px-6">
        <p className="mt-1 text-sm text-gray-600">
          {t('landing.scales.gencat.description')}
        </p>
      </div>

      {/* Media Section */}
      {(images.length > 0 || recordings.length > 0) && (
        <div className="mt-6 space-y-4">
          <h3 className="text-sm font-medium text-gray-700">
            {t('assessment.files')}
          </h3>

          <div className="grid grid-cols-2 gap-4">
            {/* Images */}
            {images.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('assessment.images')}
                </h4>
                <div className="space-y-2">
                  {images.map((image) => (
                    <div
                      key={image.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <Image className="h-4 w-4 text-gray-400" />
                        <a
                          href={image.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline flex items-center gap-1"
                        >
                          {new Date(image.created_at).toLocaleDateString(
                            'ca-ES'
                          )}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3 w-3"
                          >
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <line x1="10" y1="14" x2="21" y2="3"></line>
                          </svg>
                        </a>
                      </div>
                      <button
                        onClick={() => handleDeleteMedia(image.id, 'image')}
                        className="p-1 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recordings */}
            {recordings.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('assessment.recordings')}
                </h4>
                <div className="space-y-2">
                  {recordings.map((recording) => (
                    <div
                      key={recording.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <FileAudio className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {new Date(recording.created_at).toLocaleDateString(
                            'ca-ES'
                          )}
                        </span>
                        <audio
                          id={recording.url}
                          src={recording.url}
                          className="hidden"
                          preload="metadata"
                          controls
                        />
                        <button
                          onClick={() => playRecording(recording.url)}
                          className={`p-1 rounded-full ${
                            playingAudio === recording.url
                              ? 'text-primary bg-gray-100'
                              : 'text-gray-400 hover:text-primary hover:bg-gray-100'
                          }`}
                          aria-label={
                            playingAudio === recording.url ? 'Pause' : 'Play'
                          }
                        >
                          {playingAudio === recording.url ? (
                            <span className="block h-4 w-4 rounded-full bg-primary animate-pulse"></span>
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4 w-4"
                            >
                              <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                          )}
                        </button>
                      </div>
                      <button
                        onClick={() =>
                          handleDeleteMedia(recording.id, 'recording')
                        }
                        className="p-1 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add the toast notification */}
      {(isUploading || uploadStatus) && (
        <div className="fixed bottom-4 right-4 bg-white shadow-lg rounded-lg px-4 py-3 flex items-center space-x-3 border border-gray-200 z-50 animate-fade-in">
          {isUploading && (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          )}
          {uploadStatus && (
            <p
              className={`text-sm ${
                uploadStatus.type === 'error'
                  ? 'text-red-600'
                  : uploadStatus.type === 'success'
                  ? 'text-green-600'
                  : 'text-gray-600'
              }`}
            >
              {uploadStatus.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}