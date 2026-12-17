import axios from "axios"
const api = axios.create({
  baseURL: "https://bjj-learning.onrender.com/api",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

  if(token){
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthRoute = originalRequest?.url?.includes("/auth/");
    const shouldRefresh = error.response?.status === 401 && !originalRequest._retry && !isAuthRoute  

    if(shouldRefresh){
      originalRequest._retry = true;
      try{
        const refreshToken = localStorage.getItem("refreshToken");
        if(!refreshToken) throw new Error("Sem refresh token");

        const res = await axios.post(
          `https://bjj-learning.onrender.com/api/auth/refresh`,
          {refreshToken}
        );
        const {accessToken} = res.data;
        localStorage.setItem("token",accessToken); 
        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

        return api(originalRequest);
      }catch(refreshError){
        localStorage.clear();
        if(window.location.pathname!=="/login"){
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
export default api;
