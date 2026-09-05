import axios from 'axios';

// El backend no usa prefijo /api; el rewrite de next.config.js se lo quita
// al pasar de /api/* a la API. En el navegador usamos mismo origen (/api/blog)
// para evitar CORS; en SSR vamos directo al backend sin el prefijo.
const isBrowser = typeof window !== 'undefined';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.estrato.lat';

const blogApiClient = axios.create({
  baseURL: isBrowser ? '/api/blog' : `${apiUrl}/blog`,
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
    blogApiClient.post('/auth/login', { email, password }),
  getMe: () => blogApiClient.get('/auth/me'),
};

export const blogPostsApi = {
  getAll: () => blogApiClient.get('/admin/posts'),
  getOne: (id: string) => blogApiClient.get(`/admin/posts/${id}`),
  create: (data: any) => blogApiClient.post('/admin/posts', data),
  update: (id: string, data: any) => blogApiClient.patch(`/admin/posts/${id}`, data),
  delete: (id: string) => blogApiClient.delete(`/admin/posts/${id}`),
};

export const blogUploadApi = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('imagen', file);
    return blogApiClient.post('/admin/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const blogCategoriasApi = {
  getAll: () => blogApiClient.get('/categorias'),
  create: (nombre: string) => blogApiClient.post('/admin/categorias', { nombre }),
};

export const blogAutoresApi = {
  getAll: () => blogApiClient.get('/autores'),
  create: (nombre: string) => blogApiClient.post('/admin/autores', { nombre }),
};
