export interface Student {
  id: string;
  regNumber: string;
  name: string;
  fatherName: string;
  cnic: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  class: string;
  department: string;
  address: string;
  password?: string;
  status: 'Active' | 'Inactive';
  profileImage?: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Inactive';
}

export type QuestionType = 'MCQ' | 'TF' | 'SHORT' | 'LONG';

export interface Question {
  id: string;
  examId: string;
  type: QuestionType;
  questionText: string;
  options?: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: string; // "A"|"B"|"C"|"D" for MCQ, "True"|"False" for TF, or text keywords/rubric for Short/Long
  marks: number;
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  description: string;
  examDate: string;
  startTime: string;
  endTime: string;
  duration: number; // in minutes
  totalMarks: number;
  passingMarks: number;
  negativeMarking: number; // penalty per wrong MCQ answer, e.g. 0.25
  status: 'Draft' | 'Published' | 'Archived';
  questionsCount?: number;
}

export interface ExamAttempt {
  id: string;
  studentId: string;
  examId: string;
  startTime: string; // ISO date string
  answers: Record<string, string>; // questionId -> answer text / option
  status: 'in_progress' | 'submitted';
  markedForReview: string[]; // array of questionIds
  warningsCount: number;
  tabSwitches: number;
  isFullscreenLocked: boolean;
  timeLeft: number; // in seconds
}

export interface Result {
  id: string;
  studentId: string;
  studentName: string;
  regNumber: string;
  className: string;
  deptName: string;
  examId: string;
  examTitle: string;
  subjectName: string;
  attemptId: string;
  obtainedMarks: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  status: 'Pass' | 'Fail';
  examDate: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'New Exam' | 'Published' | 'Reminder' | 'Result' | 'Alert' | 'System';
  timestamp: string;
  isRead: boolean;
  userId?: string; // empty means global
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: 'Admin' | 'Student';
  action: string;
  details: string;
  timestamp: string;
}
