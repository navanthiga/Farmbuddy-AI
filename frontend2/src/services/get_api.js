import axios from "axios";

const API_URL = "http://localhost:8000/farmer";

export const getFarmer = async (user) => {
    try {
        const response = await axios.get(`${API_URL}/${user}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default getFarmer;