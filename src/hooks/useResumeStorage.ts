import { useState, useEffect, useRef, useCallback } from 'react';
import { ResumeData, ResumeSectionKey } from '../types/resume';
import { initialSampleData } from '../data/initialData';
import { emptyResumeData } from '../data/emptyData';

const STORAGE_KEY = 'ats_onepage_resume_data_v1';

export function useResumeStorage() {
  const [data, setData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (err) {
      console.error('Error reading localStorage resume data:', err);
    }
    return initialSampleData;
  });

  const [lastSaved, setLastSaved] = useState<string | null>(() => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  const [isSaving, setIsSaving] = useState(false);
  const debounceTimerRef = useRef<number | null>(null);

  const saveToStorage = useCallback((newData: ResumeData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      const now = new Date();
      setLastSaved(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setIsSaving(false);
    } catch (err) {
      console.error('Failed to save resume data to localStorage:', err);
      setIsSaving(false);
    }
  }, []);

  // Debounced auto-save whenever `data` changes
  useEffect(() => {
    setIsSaving(true);
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      saveToStorage(data);
    }, 600);

    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [data, saveToStorage]);

  const loadSample = useCallback(() => {
    setData(initialSampleData);
    saveToStorage(initialSampleData);
  }, [saveToStorage]);

  const startBlank = useCallback(() => {
    setData(emptyResumeData);
    saveToStorage(emptyResumeData);
  }, [saveToStorage]);

  const updatePersonalInfo = useCallback((info: Partial<ResumeData['personalInfo']>) => {
    setData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, ...info }
    }));
  }, []);

  const updateEducation = useCallback((education: ResumeData['education']) => {
    setData(prev => ({ ...prev, education }));
  }, []);

  const updateSkills = useCallback((skills: Partial<ResumeData['skills']>) => {
    setData(prev => ({
      ...prev,
      skills: { ...prev.skills, ...skills }
    }));
  }, []);

  const updateExperience = useCallback((experience: ResumeData['experience']) => {
    setData(prev => ({ ...prev, experience }));
  }, []);

  const updateProjects = useCallback((projects: ResumeData['projects']) => {
    setData(prev => ({ ...prev, projects }));
  }, []);

  const updateHackathons = useCallback((hackathons: ResumeData['hackathons']) => {
    setData(prev => ({ ...prev, hackathons }));
  }, []);

  const updateCertifications = useCallback((certifications: ResumeData['certifications']) => {
    setData(prev => ({ ...prev, certifications }));
  }, []);

  const toggleSectionVisibility = useCallback((section: ResumeSectionKey) => {
    setData(prev => {
      const current = prev.hiddenSections ?? [];
      const exists = current.includes(section);
      return {
        ...prev,
        hiddenSections: exists
          ? current.filter(s => s !== section)
          : [...current, section],
      };
    });
  }, []);

  return {
    data,
    setData,
    lastSaved,
    isSaving,
    loadSample,
    startBlank,
    updatePersonalInfo,
    updateEducation,
    updateSkills,
    updateExperience,
    updateProjects,
    updateHackathons,
    updateCertifications,
    toggleSectionVisibility,
  };
}
