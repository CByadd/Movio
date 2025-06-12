import * as SecureStore from 'expo-secure-store';

export const storeToken = async (token: string): Promise<void> => {
  await SecureStore.setItemAsync('token', token);

};

export const getToken = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync('token');
  } catch (e) {
    console.error('Failed to get token', e);
    return null;
  }
};

export const clearToken = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync('token');
  } catch (e) {
    console.error('Failed to clear token', e);
  }
};
