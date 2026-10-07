export type UserRole = 'admin' | 'veterinarian' | 'pet_owner';

export interface PetOwnerProfile {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  address?: string | null;
}

export interface VeterinarianProfile {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  specialty: string;
  license_number: string;
}

export interface User {
  id: number;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  pet_owner?: PetOwnerProfile | null;
  veterinarian?: VeterinarianProfile | null;
}

export interface Pet {
  id: number;
  owner_id: number;
  name: string;
  species: string;
  breed?: string | null;
  gender: 'male' | 'female';
  birth_date?: string | null;
  weight?: number | null;
  notes?: string | null;
  created_at: string;
  owner?: PetOwnerProfile | null;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Appointment {
  id: number;
  pet_id: number;
  veterinarian_id: number;
  appointment_date: string;
  appointment_time: string;
  reason: string;
  status: AppointmentStatus;
  notes?: string | null;
  created_at: string;
  pet?: {
    id: number;
    name: string;
    species: string;
    breed?: string | null;
  };
  veterinarian?: {
    id: number;
    first_name: string;
    last_name: string;
    specialty: string;
    phone: string;
  };
}

export interface Prescription {
  id: number;
  medical_record_id: number;
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string | null;
  medical_record?: {
    id: number;
    pet_id: number;
    diagnosis: string;
    visit_date: string;
    pet?: {
      id: number;
      name: string;
      species: string;
      breed?: string | null;
    } | null;
  } | null;
}

export interface MedicalRecord {
  id: number;
  pet_id: number;
  veterinarian_id: number;
  appointment_id?: number | null;
  visit_date: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  notes?: string | null;
  veterinarian?: {
    id: number;
    first_name: string;
    last_name: string;
    specialty: string;
  } | null;
  pet?: {
    id: number;
    name: string;
    species: string;
    breed?: string | null;
    gender?: string | null;
  } | null;
  prescriptions: Prescription[];
}

export interface Vaccination {
  id: number;
  pet_id: number;
  veterinarian_id: number;
  vaccine_name: string;
  vaccination_date: string;
  next_due_date?: string | null;
  notes?: string | null;
  status: 'completed' | 'upcoming' | 'overdue';
  pet?: {
    id: number;
    name: string;
    species: string;
  };
  veterinarian?: {
    id: number;
    first_name: string;
    last_name: string;
    specialty: string;
  };
}

export interface AdminDashboardStats {
  total_users: number;
  total_veterinarians: number;
  total_pet_owners: number;
  total_pets: number;
  total_appointments: number;
  appointments_by_status: Record<string, number>;
  recent_appointments: Appointment[];
}

export interface VetDashboardStats {
  veterinarian_name: string;
  total_treated_pets: number;
  today_appointments: Appointment[];
  upcoming_appointments: Appointment[];
  recent_medical_records: MedicalRecord[];
}

export interface PetOwnerDashboardStats {
  owner_name: string;
  my_pets: Pet[];
  my_upcoming_appointments: Appointment[];
  latest_medical_records: MedicalRecord[];
  vaccination_summary: {
    upcoming: number;
    overdue: number;
    completed: number;
  };
}

export interface DashboardResponse {
  role: UserRole;
  admin_stats?: AdminDashboardStats | null;
  vet_stats?: VetDashboardStats | null;
  owner_stats?: PetOwnerDashboardStats | null;
}

export interface VitalSigns {
  temperature_celsius?: number;
  heart_rate_bpm?: number;
  respiratory_rate?: number;
}

export interface SymptomAnalysisRequest {
  pet_id?: number;
  species: string;
  breed?: string;
  age_months?: number;
  weight_kg?: number;
  gender?: string;
  symptoms: string[];
  additional_notes?: string;
  duration_days?: number;
  vital_signs?: VitalSigns;
  api_key?: string;
  provider?: 'local' | 'cloud' | 'gemini' | 'openai_compatible';
  model_name?: string;
  custom_api_url?: string;
}

export interface DifferentialDiagnosisItem {
  condition_fa: string;
  condition_en: string;
  likelihood: 'بالا' | 'متوسط' | 'پایین';
  confidence_score: number;
  description: string;
}

export interface SymptomAnalysisResponse {
  triage_level: 'اورژانسی' | 'فوری' | 'عادی';
  triage_color: 'red' | 'amber' | 'green';
  triage_reason: string;
  differential_diagnoses: DifferentialDiagnosisItem[];
  recommended_diagnostic_tests: string[];
  red_flags: string[];
  immediate_actions: string[];
  contraindications_warnings: string[];
  vital_signs_evaluation?: string | null;
  deep_clinical_analysis?: string | null;
  disclaimer: string;
  engine_used: string;
  engine_badge: 'local_cdss' | 'gemini_cloud' | 'openai_cloud' | string;
  timestamp: string;
}

export interface CommonSymptomsResponse {
  general: string[];
  by_species: Record<string, string[]>;
}

export interface TestConnectionRequest {
  provider: string;
  api_key: string;
  model_name?: string;
  custom_api_url?: string;
}

export interface TestConnectionResponse {
  success: boolean;
  provider: string;
  model: string;
  message: string;
  latency_ms?: number;
}

export interface ClinicAISettingResponse {
  id: number;
  provider: 'gemini' | 'openai_compatible' | string;
  has_api_key: boolean;
  masked_api_key?: string | null;
  model_name: string;
  custom_api_url?: string | null;
  is_enabled: boolean;
  updated_at?: string | null;
}

export interface ClinicAISettingUpdate {
  provider?: string;
  api_key?: string;
  model_name?: string;
  custom_api_url?: string;
  is_enabled?: boolean;
}

export interface PublicAIStatusResponse {
  is_configured: boolean;
  provider: string;
  model_name: string;
  is_enabled: boolean;
}

