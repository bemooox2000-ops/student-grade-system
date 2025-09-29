import React, { useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface Grade {
  id: string;
  grade: number;
  student_id: string;
  students?: {
    code: string;
    name: string;
  };
}

interface GradeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  grade: Grade;
  onSubmit: (grade: number) => Promise<void>;
  onNext: () => void;
}

export function GradeDialog({ isOpen, onClose, grade, onSubmit, onNext }: GradeDialogProps) {
  const [tempGrade, setTempGrade] = React.useState(grade.grade.toString());
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
    setTempGrade(grade.grade.toString());
  }, [isOpen, grade]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newGrade = Number(tempGrade);
    
    if (isNaN(newGrade) || newGrade < 0 || newGrade > 100) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(newGrade);
      onNext();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" onKeyDown={handleKeyDown}>
        <DialogHeader>
          <DialogTitle>إدخال درجة الطالب</DialogTitle>
          <DialogDescription>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="font-mono">
                {grade.students?.code}
              </Badge>
              <span className="font-medium">{grade.students?.name}</span>
            </div>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="flex flex-col gap-2">
              <Input
                ref={inputRef}
                type="number"
                value={tempGrade}
                onChange={(e) => setTempGrade(e.target.value)}
                className="text-lg text-center"
                min="0"
                max="100"
                placeholder="أدخل الدرجة"
              />
              <div className="text-xs text-center text-muted-foreground">
                اضغط Enter للانتقال للطالب التالي، أو Esc للإغلاق
              </div>
            </div>
          </div>
          <DialogFooter className="flex justify-between">
            <Button
              variant="ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              إلغاء
            </Button>
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "جاري الحفظ..." : "حفظ والانتقال للتالي"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}