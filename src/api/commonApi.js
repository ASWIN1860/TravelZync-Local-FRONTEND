import axios from 'axios';

const commonApi = async (method, url, data, header) => {
    const config = {
        method: method,
        url: url,
        data: data,
        headers: header ? header : { "Content-Type": "application/json" }
    };
    
    return await axios(config).catch((err) => {
        return err;
    });
}

export default commonApi;