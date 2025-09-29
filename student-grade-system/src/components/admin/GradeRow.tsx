import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Database } from "@/integrations/supabase/types";

export interface Grade {
  id: string;
  grade: number;
  student_id: string;
  students?: {
    code: string;
    name: string;
  };
}

interface GradeRowProps {
  grade: Grade;
  updateGrade: (id: string, updates: Database['public']['Tables']['grades']['Update']) => Promise<void>;
  deleteGrade: (id: string) => Promise<void>;
  selectedWeek: number;
  toast: any;
  onSelect: () => void;
}

const GradeRow = memo(({ grade, deleteGrade, onSelect }: GradeRowProps) => {

  const handleUpdate = async () => {
    if (!isEditing) {
      setIsEditing(true);
      setTempGrade(grade.grade.toString());
      return;
    }

    const newGrade = Number(tempGrade);
    if (isNaN(newGrade) || newGrade < 0 || newGrade > 100) {
      toast({
        title: "خطأ",
        description: "الدرجة يجب أن تكون رقماً بين 0 و 100",
        variant: "destructive"
      });
      return;
    }

    try {
      await updateGrade(grade.id, {
        grade: newGrade,
        week_number: selectedWeek,
        student_id: grade.student_id
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating grade:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تحديث الدرجة",
        variant: "destructive"
      });
    }
  };

  const gradeValue = grade.grade;
  const getGradeColorClass = (value: number) => {
    if (value >= 90) return "text-green-600 dark:text-green-500";
    if (value >= 70) return "text-yellow-600 dark:text-yellow-500";
    return "text-red-600 dark:text-red-500";
  };

  return (
    <TableRow>
      <TableCell>
        <Badge variant="outline" className="font-mono">
          {grade.students?.code}
        </Badge>
      </TableCell>
      <TableCell className="font-medium">
        {grade.students?.name}
      </TableCell>
      <TableCell>
        {isEditing ? (
          <Input 
            type="number"
            value={tempGrade}
            onChange={(e) => setTempGrade(e.target.value)}
            className="w-20"
            min="0"
            max="100"
          />
        ) : (
          <span className={`font-bold ${getGradeColorClass(gradeValue)}`}>
            {gradeValue}
          </span>
        )}
      </TableCell>
      <TableCell>
        <Badge 
          variant={gradeValue >= 90 ? "default" : gradeValue >= 70 ? "secondary" : "destructive"}
          className={getGradeColorClass(gradeValue)}
        >
          {gradeValue >= 90 ? "ممتاز" : gradeValue >= 70 ? "جيد" : "يحتاج تحسين"}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleUpdate}
          >
            {isEditing ? "حفظ" : "تعديل"}
          </Button>
          {!isEditing && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-destructive hover:text-destructive"
              onClick={() => deleteGrade(grade.id)}
            >
              حذف
            </Button>
          )}
          {isEditing && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsEditing(false)}
            >
              إلغاء
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
});

GradeRow.displayName = 'GradeRow';

export default GradeRow;