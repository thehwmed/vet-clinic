import api from './api';
import {
  Pet,
  Appointment,
  MedicalRecord,
  Vaccination,
  Prescription,
  User,
  VeterinarianProfile,
  PetOwnerProfile,
  DashboardResponse,
  SymptomAnalysisRequest,
  SymptomAnalysisResponse,
  CommonSymptomsResponse,
  TestConnectionRequest,
  TestConnectionResponse,
  ClinicAISettingResponse,
  ClinicAISettingUpdate,
  PublicAIStatusResponse,
} from '../types';

export const clinicService = {
  // ---------------- Pets ----------------
  async getPets(params?: { owner_id?: number; species?: string; search?: string }): Promise<Pet[]> {
    const res = await api.get<Pet[]>('/pets', { params });
    return res.data;
  },

  async getPet(id: number): Promise<Pet> {
    const res = await api.get<Pet>(`/pets/${id}`);
    return res.data;
  },

  async createPet(data: Partial<Pet>): Promise<Pet> {
    const res = await api.post<Pet>('/pets', data);
    return res.data;
  },

  async updatePet(id: number, data: Partial<Pet>): Promise<Pet> {
    const res = await api.put<Pet>(`/pets/${id}`, data);
    return res.data;
  },

  async deletePet(id: number): Promise<{ message: string }> {
    const res = await api.delete(`/pets/${id}`);
    return res.data;
  },

  // ---------------- Appointments ----------------
  async getAppointments(params?: {
    status?: string;
    appointment_date?: string;
    start_date?: string;
    end_date?: string;
    veterinarian_id?: number;
    pet_id?: number;
    search?: string;
  }): Promise<Appointment[]> {
    const res = await api.get<Appointment[]>('/appointments', { params });
    return res.data;
  },

  async bookAppointment(data: {
    pet_id: number;
    veterinarian_id: number;
    appointment_date: string;
    appointment_time: string;
    reason: string;
    notes?: string;
  }): Promise<Appointment> {
    const res = await api.post<Appointment>('/appointments', data);
    return res.data;
  },

  async updateAppointmentStatus(id: number, status: string, notes?: string): Promise<Appointment> {
    const res = await api.put<Appointment>(`/appointments/${id}/status`, { status, notes });
    return res.data;
  },

  async deleteAppointment(id: number): Promise<{ message: string }> {
    const res = await api.delete(`/appointments/${id}`);
    return res.data;
  },

  // ---------------- Medical Records ----------------
  async getMedicalRecords(params?: { pet_id?: number }): Promise<MedicalRecord[]> {
    const res = await api.get<MedicalRecord[]>('/medical-records', { params });
    return res.data;
  },

  async getMedicalRecord(id: number): Promise<MedicalRecord> {
    const res = await api.get<MedicalRecord>(`/medical-records/${id}`);
    return res.data;
  },

  async createMedicalRecord(data: {
    pet_id: number;
    veterinarian_id?: number | null;
    appointment_id?: number | null;
    symptoms: string;
    diagnosis: string;
    treatment: string;
    notes?: string;
  }): Promise<MedicalRecord> {
    const res = await api.post<MedicalRecord>('/medical-records', data);
    return res.data;
  },

  // ---------------- Vaccinations ----------------
  async getVaccinations(params?: { pet_id?: number; status?: string }): Promise<Vaccination[]> {
    const res = await api.get<Vaccination[]>('/vaccinations', { params });
    return res.data;
  },

  async createVaccination(data: {
    pet_id: number;
    vaccine_name: string;
    vaccination_date: string;
    next_due_date?: string | null;
    notes?: string;
  }): Promise<Vaccination> {
    const res = await api.post<Vaccination>('/vaccinations', data);
    return res.data;
  },

  async updateVaccination(
    id: number,
    data: {
      vaccine_name?: string;
      vaccination_date?: string;
      next_due_date?: string | null;
      notes?: string | null;
    }
  ): Promise<Vaccination> {
    const res = await api.put<Vaccination>(`/vaccinations/${id}`, data);
    return res.data;
  },

  async deleteVaccination(id: number): Promise<{ message: string }> {
    const res = await api.delete(`/vaccinations/${id}`);
    return res.data;
  },

  // ---------------- Prescriptions ----------------
  async getPrescriptions(params?: { medical_record_id?: number; pet_id?: number }): Promise<Prescription[]> {
    const res = await api.get<Prescription[]>('/prescriptions', { params });
    return res.data;
  },

  async createPrescription(data: {
    medical_record_id: number;
    medicine_name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
  }): Promise<Prescription> {
    const res = await api.post<Prescription>('/prescriptions', data);
    return res.data;
  },

  async deletePrescription(id: number): Promise<{ message: string }> {
    const res = await api.delete(`/prescriptions/${id}`);
    return res.data;
  },

  // ---------------- Users & Roles ----------------
  async getUsers(params?: { role?: string; search?: string }): Promise<User[]> {
    const res = await api.get<User[]>('/users', { params });
    return res.data;
  },

  async updateUserStatus(id: number, is_active: boolean): Promise<User> {
    const res = await api.put<User>(`/users/${id}/status`, { is_active });
    return res.data;
  },

  async getVeterinarians(params?: { search?: string }): Promise<VeterinarianProfile[]> {
    const res = await api.get<VeterinarianProfile[]>('/veterinarians', { params });
    return res.data;
  },

  async createVeterinarian(data: any): Promise<VeterinarianProfile> {
    const res = await api.post<VeterinarianProfile>('/veterinarians', data);
    return res.data;
  },

  async getPetOwners(params?: { search?: string }): Promise<PetOwnerProfile[]> {
    const res = await api.get<PetOwnerProfile[]>('/pet-owners', { params });
    return res.data;
  },

  // ---------------- Dashboard ----------------
  async getDashboardStats(): Promise<DashboardResponse> {
    const res = await api.get<DashboardResponse>('/dashboard/stats');
    return res.data;
  },

  // ---------------- Global Search ----------------
  async searchGlobal(q: string): Promise<{ pets: Pet[]; owners: PetOwnerProfile[]; veterinarians: VeterinarianProfile[] }> {
    const res = await api.get('/search/global', { params: { q } });
    return res.data;
  },

  // ---------------- AI Clinical Assistant ----------------
  async getCommonSymptoms(): Promise<CommonSymptomsResponse> {
    const res = await api.get<CommonSymptomsResponse>('/ai/common-symptoms');
    return res.data;
  },

  async analyzeSymptoms(data: SymptomAnalysisRequest): Promise<SymptomAnalysisResponse> {
    const res = await api.post<SymptomAnalysisResponse>('/ai/analyze-symptoms', data);
    return res.data;
  },

  async testAIConnection(data: TestConnectionRequest): Promise<TestConnectionResponse> {
    const res = await api.post<TestConnectionResponse>('/ai/test-connection', data);
    return res.data;
  },

  async getClinicAISettings(): Promise<ClinicAISettingResponse> {
    const res = await api.get<ClinicAISettingResponse>('/ai/settings');
    return res.data;
  },

  async updateClinicAISettings(data: ClinicAISettingUpdate): Promise<ClinicAISettingResponse> {
    const res = await api.put<ClinicAISettingResponse>('/ai/settings', data);
    return res.data;
  },

  async getPublicAIStatus(): Promise<PublicAIStatusResponse> {
    const res = await api.get<PublicAIStatusResponse>('/ai/status');
    return res.data;
  }
};

