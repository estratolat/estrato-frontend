import axios from 'axios';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://estrato-backend.vercel.app';

const blogApiClient = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de blog
blogApiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('blog_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

blogApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('blog_token');
      window.location.href = '/admin/blog';
    }
    return Promise.reject(error);
  }
);

export const blogAuthApi = {
  login: (email: string, password: string) =>
    blogApiClient.post('/blog/auth/login', { email, password }),
  getMe: () => blogApiClient.get('/blog/auth/me'),
};

export const blogPostsApi = {
  getAll: () => blogApiClient.get('/blog/admin/posts'),
  getOne: (id: string) => blogApiClient.get(`/blog/admin/posts/${id}`),
  create: (data: any) => blogApiClient.post('/blog/admin/posts', data),
  update: (id: string, data: any) => blogApiClient.patch(`/blog/admin/posts/${id}`, data),
  delete: (id: string) => blogApiClient.delete(`/blog/admin/posts/${id}`),
};

export const blogUploadApi = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('imagen', file);
    return blogApiClient.post('/blog/admin/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
