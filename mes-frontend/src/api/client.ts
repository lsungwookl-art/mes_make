import axios from 'axios';

// Axios 인스턴스 생성 - 모든 API 요청의 기본 설정
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 - localStorage에서 토큰 꺼내 헤더에 자동 첨부
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mes_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터 - 401 에러 시 자동 로그아웃
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('mes_token');
      localStorage.removeItem('mes_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
