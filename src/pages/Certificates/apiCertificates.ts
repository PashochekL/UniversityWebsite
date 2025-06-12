import api from "../../token/refresh";

export async function fetchProfile() {
  const { data } = await api.get('/api/Profile');
  return data;
}

export async function fetchStudentProfile() {
  const { data } = await api.get('/api/Profile/student');
  return data;
}

export async function fetchEmployeeProfile() {
  const { data } = await api.get('/api/Profile/employee');
  return data;
}

export async function fetchCertificates(userType: string, ownerId: string) {
  const { data } = await api.get(`/api/Certificates/userType/${userType}/entity/${ownerId}`);
  return data;
}
