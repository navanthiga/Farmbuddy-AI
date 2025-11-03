import axios from 'axios';

const API_URL = 'http://localhost:8000/farmer';

export const addFarmer = async (farmerData) => {
    try {
        await axios.post(`${API_URL}/add`, farmerData);
        return;
    } catch (error) {
        throw error;
    }
};

export default addFarmer;
