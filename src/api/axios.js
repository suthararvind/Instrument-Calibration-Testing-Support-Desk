import axios from 'axios'; //http client library

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});


////interceptors = executes automatically before an Axios request is sent. reads JWT from local storage and adds authorization header. 
api.interceptors.request.use((config) => { 
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Token expire ho gaya toh login pe bhej do
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401 && localStorage.getItem('token')) {
            localStorage.clear();
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

export default api;