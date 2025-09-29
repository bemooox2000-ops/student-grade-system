export interface DatabaseStudent {
    id: string;
    code: string;
    name: string | null;
    gender: 'male' | 'female';
    group_id: string;
    sequence_number: number;
    created_at: string;
    updated_at: string;
}

export interface DatabaseGrade {
    id: string;
    grade: number;
    student_id: string;
    week_number: number;
    created_at: string;
    updated_at: string;
}

export interface Grade {
    id: string;
    grade: number;
    student_id: string;
    students?: {
        name: string | null;
        code: string;
        gender: 'male' | 'female';
        sequence_number: number;
    };
}