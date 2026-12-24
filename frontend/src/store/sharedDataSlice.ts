import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export enum CrudRoleEnum {
    CREATE = 'CREATE',
    READ = 'READ',
    UPDATE = 'UPDATE',
    DELETE = 'DELETE',
}

export interface PayloadIdentifier {
    id: number | string;
    type: string;
    action?: CrudRoleEnum;
}

interface SharedDataState {
    payload: PayloadIdentifier | null;
}

const initialState: SharedDataState = {
    payload: null,
};

const sharedDataSlice = createSlice({
    name: 'sharedData',
    initialState,
    reducers: {
        setPayload(state, action: PayloadAction<PayloadIdentifier | null>) {
            state.payload = action.payload;
        },
        clearPayload(state) {
            state.payload = null;
        },
    },
});

export const {setPayload, clearPayload} = sharedDataSlice.actions;
export default sharedDataSlice.reducer;
