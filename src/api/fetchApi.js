import commonApi from './commonApi';

const BASE_URL = "http://127.0.0.1:8000";

//  Register Regular User
export const registerAPI = async (user) => {
    return await commonApi("POST", `${BASE_URL}/api/auth/register/`, user, "");
}

// Login 
export const loginAPI = async (user) => {
    return await commonApi("POST", `${BASE_URL}/api/auth/login/`, user, "");
}

// Register Bus Operator
export const registerBusAPI = async (busData) => {
    return await commonApi("POST", `${BASE_URL}/api/auth/register-bus/`, busData, "");
}