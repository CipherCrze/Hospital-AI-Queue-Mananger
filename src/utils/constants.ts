/** Departments supported by the hospital */
export const DEPARTMENTS = [
  'General Medicine',
  'Cardiology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'ENT',
  'Ophthalmology',
  'Gynecology',
];

/** Patient visit types */
export const VISIT_TYPES = ['New', 'Follow-up', 'Emergency'];

/** Severity level definitions with label and color */
export const SEVERITY_LEVELS = [
  { value: 1, label: 'Mild', color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)' },
  { value: 2, label: 'Moderate', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.12)' },
  { value: 3, label: 'Significant', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.12)' },
  { value: 4, label: 'Severe', color: '#F97316', bg: 'rgba(249, 115, 22, 0.12)' },
  { value: 5, label: 'Critical', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.12)' },
];

/** Quick lookup for severity colors */
export const SEVERITY_COLORS = {
  1: '#10B981',
  2: '#3B82F6',
  3: '#F59E0B',
  4: '#F97316',
  5: '#EF4444',
};

/** Doctors available in the hospital */
export const DOCTORS = [
  { id: 0, name: 'Dr. Sharma', department: 'General Medicine' },
  { id: 1, name: 'Dr. Patel', department: 'General Medicine' },
  { id: 2, name: 'Dr. Gupta', department: 'Cardiology' },
  { id: 3, name: 'Dr. Reddy', department: 'Orthopedics' },
  { id: 4, name: 'Dr. Kumar', department: 'Pediatrics' },
  { id: 5, name: 'Dr. Singh', department: 'Dermatology' },
  { id: 6, name: 'Dr. Joshi', department: 'ENT' },
  { id: 7, name: 'Dr. Mehta', department: 'Ophthalmology' },
  { id: 8, name: 'Dr. Verma', department: 'Gynecology' },
  { id: 9, name: 'Dr. Iyer', department: 'Cardiology' },
];

/** Status badge color mapping */
export const STATUS_COLORS = {
  waiting: { bg: 'rgba(245, 158, 11, 0.12)', text: '#D97706', label: 'Waiting' },
  'in-progress': { bg: 'rgba(59, 130, 246, 0.12)', text: '#2563EB', label: 'In Progress' },
  completed: { bg: 'rgba(16, 185, 129, 0.12)', text: '#059669', label: 'Completed' },
  emergency: { bg: 'rgba(239, 68, 68, 0.12)', text: '#DC2626', label: 'Emergency' },
  late: { bg: 'rgba(249, 115, 22, 0.12)', text: '#EA580C', label: 'Late Arrival' },
};

/** Random first names for patient generator */
export const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun',
  'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
  'Ananya', 'Diya', 'Myra', 'Sara', 'Aanya',
  'Aadhya', 'Isha', 'Riya', 'Priya', 'Kavya',
  'Rahul', 'Amit', 'Neha', 'Pooja', 'Rohan',
  'Sneha', 'Deepak', 'Anjali', 'Vikram', 'Meera',
];

/** Random last names for patient generator */
export const LAST_NAMES = [
  'Sharma', 'Patel', 'Gupta', 'Singh', 'Kumar',
  'Reddy', 'Verma', 'Joshi', 'Mehta', 'Iyer',
  'Nair', 'Rao', 'Das', 'Mukherjee', 'Chatterjee',
  'Desai', 'Bose', 'Kapoor', 'Malhotra', 'Thakur',
];

/** Common symptoms for random generation */
export const SYMPTOMS_LIST = [
  'fever', 'headache', 'cough', 'cold', 'body_pain',
  'fatigue', 'nausea', 'dizziness', 'chest_pain', 'shortness_of_breath',
  'joint_pain', 'back_pain', 'skin_rash', 'sore_throat', 'ear_pain',
  'blurred_vision', 'stomach_ache', 'vomiting', 'muscle_pain', 'insomnia',
];
