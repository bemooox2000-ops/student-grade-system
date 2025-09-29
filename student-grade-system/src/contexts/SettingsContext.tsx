import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Settings {
  totalWeeks: number;
  maxGrade: number;
  passGrade: number;
  fontSize: string;
  direction: string;
  itemsPerPage: number;
  sortStudentsBy: string;
  showGradeColors: boolean;
  enableTwoFactor: boolean;
  sessionTimeout: number;
}

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => Promise<void>;
  isLoading: boolean;
}

const defaultSettings: Settings = {
  totalWeeks: 35,
  maxGrade: 100,
  passGrade: 60,
  fontSize: 'normal',
  direction: 'rtl',
  itemsPerPage: 10,
  sortStudentsBy: 'code',
  showGradeColors: true,
  enableTwoFactor: false,
  sessionTimeout: 30
};

const SettingsContext = createContext<SettingsContextType | null>(null);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  // جلب الإعدادات عند بدء التطبيق
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from('system_settings')
          .select('*')
          .single();

        if (error) {
          console.error('Supabase error:', error);
          // إذا كان الخطأ بسبب عدم وجود السجل، نستخدم الإعدادات الافتراضية
          if (error.code === 'PGRST116') {
            setSettings(defaultSettings);
            return;
          }
          throw error;
        }

        if (data) {
          setSettings(prev => ({
            ...prev,
            totalWeeks: data.total_weeks,
            maxGrade: data.max_grade,
            passGrade: data.pass_grade
          }));
        }

        // تطبيق الإعدادات المحفوظة محلياً
        const storedFontSize = localStorage.getItem('fontSize');
        const storedDirection = localStorage.getItem('direction');
        
        if (storedFontSize) {
          setSettings(prev => ({ ...prev, fontSize: storedFontSize }));
          document.documentElement.style.fontSize = {
            small: '14px',
            normal: '16px',
            large: '18px'
          }[storedFontSize] || '16px';
        }

        if (storedDirection) {
          setSettings(prev => ({ ...prev, direction: storedDirection }));
          document.dir = storedDirection;
        }

      } catch (error: any) {
        console.error('Error fetching settings:', error);
        let errorMessage = "حدث خطأ أثناء جلب إعدادات النظام";
        
        if (error.code === 'PGRST116') {
          errorMessage = "لم يتم العثور على إعدادات النظام";
        } else if (error.code === 'PGRST301') {
          errorMessage = "لا يوجد صلاحية للوصول لإعدادات النظام";
        } else if (error.message) {
          errorMessage = `خطأ: ${error.message}`;
        }
        
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // تحديث الإعدادات
  const updateSettings = async (newSettings: Partial<Settings>) => {
    try {
      setIsLoading(true);

      // تحديث الإعدادات في قاعدة البيانات
      if ('totalWeeks' in newSettings || 'maxGrade' in newSettings || 'passGrade' in newSettings) {
        const { data: settingsData } = await supabase
          .from('system_settings')
          .select('id')
          .single();

        if (settingsData) {
          const { error: updateError } = await supabase
            .from('system_settings')
            .update({
              total_weeks: newSettings.totalWeeks ?? settings.totalWeeks,
              max_grade: newSettings.maxGrade ?? settings.maxGrade,
              pass_grade: newSettings.passGrade ?? settings.passGrade,
              updated_by: (await supabase.auth.getUser()).data.user?.id
            })
            .eq('id', settingsData.id);

          if (updateError) throw updateError;
        }
      }

      // تحديث الإعدادات المحلية
      if (newSettings.fontSize) {
        localStorage.setItem('fontSize', newSettings.fontSize);
        document.documentElement.style.fontSize = {
          small: '14px',
          normal: '16px',
          large: '18px'
        }[newSettings.fontSize];
      }

      if (newSettings.direction) {
        localStorage.setItem('direction', newSettings.direction);
        document.dir = newSettings.direction;
      }

      // تحديث حالة الإعدادات
      setSettings(prev => ({ ...prev, ...newSettings }));

      toast({
        title: "تم التحديث",
        description: "تم تحديث الإعدادات بنجاح"
      });

    } catch (error) {
      console.error('Error updating settings:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تحديث الإعدادات",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, isLoading }}>
      {children}
    </SettingsContext.Provider>
  );
};