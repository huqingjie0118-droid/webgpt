import axios from "axios";

//请求拦截器
axios.interceptors.request.use(
  (config) => {
    // if(!localStorage.getItem('user_id')){
    //     $router.push("/login")
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
// 响应拦截器
axios.interceptors.response.use(
  (res) => {
    return res;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axios;
