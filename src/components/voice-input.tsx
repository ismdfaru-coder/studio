"use client";

import { useState, useRef } from 'react';
import { Mic, MicOff, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { voiceToTextQuery } from '@/ai/flows/voice-to-text-query';

interface VoiceInputProps {
  onTextReceived: (text: string) => void;
  disabled?: boolean;
}

export function VoiceInput({ onTextReceived, disabled }: VoiceInputProps) {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleStartRecording = async () => {
    if (isRecording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        setIsProcessing(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const { output } = await voiceToTextQuery({ audioDataUri: base64Audio });
            if (output?.text) {
              onTextReceived(output.text);
              toast({ title: "Voice input processed.", description: "Your query has been updated." });
            } else {
              throw new Error("AI could not process audio.");
            }
          } catch (error) {
            console.error("Error processing audio:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to process voice input." });
          } finally {
            setIsProcessing(false);
          }
        };
        // Stop all tracks to turn off the microphone indicator
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast({ variant: "destructive", title: "Microphone Error", description: "Could not access the microphone." });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (disabled || isProcessing) return;
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  };

  const Icon = isProcessing 
    ? LoaderCircle 
    : isRecording ? MicOff : Mic;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleRecording}
      disabled={disabled || isProcessing}
      className={`absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 ${isRecording ? 'text-destructive animate-pulse' : ''} ${isProcessing ? 'animate-spin' : ''}`}
      aria-label={isRecording ? 'Stop recording' : 'Start recording'}
    >
      <Icon className="h-5 w-5" />
    </Button>
  );
}
