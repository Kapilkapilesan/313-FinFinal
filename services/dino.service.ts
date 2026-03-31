import { API_BASE_URL, getHeaders } from './api.config';

export interface FieldOfficer {
    id: number;
    name: string;
    user_name: string;
    staff_id: string;
}

export interface DinoCenter {
    id: number;
    CSU_id: string;
    center_name: string;
}

export interface CenterCollection {
    center_id: number;
    CSU_id: string;
    center_name: string;
    amount: number;
    np_count: number;
    np_amount: number;
    up_count: number;
    up_amount: number;
}

export interface CollectionDataResponse {
    centers: CenterCollection[];
    totals: {
        total_amount: number;
        total_np_count: number;
        total_np_amount: number;
        total_up_count: number;
        total_up_amount: number;
    };
}

export const dinoService = {
    /**
     * Get field officers for dropdown
     */
    getFieldOfficers: async (): Promise<FieldOfficer[]> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/field-officers`, {
                method: 'GET',
                headers: getHeaders()
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to fetch field officers');
            }

            return result.data || [];
        } catch (error) {
            console.error('Failed to fetch field officers:', error);
            throw error;
        }
    },

    /**
     * Get centers for a specific field officer
     */
    getCenters: async (fieldOfficerId: number): Promise<DinoCenter[]> => {
        try {
            const url = new URL(`${API_BASE_URL}/dino/centers`);
            url.searchParams.append('field_officer_id', fieldOfficerId.toString());

            const response = await fetch(url.toString(), {
                method: 'GET',
                headers: getHeaders()
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to fetch centers');
            }

            return result.data || [];
        } catch (error) {
            console.error('Failed to fetch centers:', error);
            throw error;
        }
    },

    /**
     * Get collection data for selected centers on a date
     */
    getCollectionData: async (centerIds: number[], date: string): Promise<CollectionDataResponse> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/collection-data`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({
                    center_ids: centerIds,
                    date: date,
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to fetch collection data');
            }

            return result.data;
        } catch (error: any) {
            // Only log if it's not a known access control error
            if (!error.message?.includes('approval') && !error.message?.includes('request_required')) {
                console.error('Failed to fetch collection data:', error);
            }
            throw error;
        }
    },

    /**
     * Mark collection data as printed on a date
     */
    markDinoAsPrinted: async (centerIds: number[], date: string): Promise<any> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/mark-as-printed`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({
                    center_ids: centerIds,
                    date: date,
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to mark data as printed');
            }

            return result;
        } catch (error) {
            console.error('Failed to mark data as printed:', error);
            throw error;
        }
    },

    /**
     * Submit a request to print Dino for a past date
     */
    requestPastDatePrint: async (fieldOfficerId: number, date: string, reason: string): Promise<any> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/past-date-request`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ field_officer_id: fieldOfficerId, requested_date: date, reason })
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Failed to submit request');
            return result;
        } catch (error) {
            console.error('Failed to submit dino request:', error);
            throw error;
        }
    },

    /**
     * Get pending Dino requests for approval
     */
    getPendingRequests: async (): Promise<any[]> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/pending-requests`, {
                method: 'GET',
                headers: getHeaders()
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Failed to fetch pending requests');
            return result.data || [];
        } catch (error) {
            console.error('Failed to fetch pending dino requests:', error);
            throw error;
        }
    },

    /**
     * Get current user's dino requests
     */
    getMyRequests: async (): Promise<any[]> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/my-requests`, {
                method: 'GET',
                headers: getHeaders()
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Failed to fetch my requests');
            return result.data || [];
        } catch (error) {
            console.error('Failed to fetch my dino requests:', error);
            throw error;
        }
    },

    /**
     * Update request status (approve/reject)
     */
    updateRequestStatus: async (requestId: number, status: 'approved' | 'rejected', reason?: string): Promise<any> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/requests/${requestId}/status`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ status, rejection_reason: reason })
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Failed to update request status');
            return result;
        } catch (error) {
            console.error('Failed to update request status:', error);
            throw error;
        }
    },

    /**
     * Check if user has access to print Dino for a date
     */
    checkDateAccess: async (date: string): Promise<{ allowed: boolean; status: string; request?: any }> => {
        try {
            const response = await fetch(`${API_BASE_URL}/dino/check-date-access?date=${date}`, {
                method: 'GET',
                headers: getHeaders()
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Failed to check date access');
            return result;
        } catch (error) {
            console.error('Failed to check date access:', error);
            throw error;
        }
    },
};
