import axios from 'axios';

const MELIPAYAMAK_API_URL = 'https://console.melipayamak.com/api';
const MELIPAYAMAK_USERNAME = process.env.MELIPAYAMAK_USERNAME || '';
const MELIPAYAMAK_PASSWORD = process.env.MELIPAYAMAK_PASSWORD || '';

export async function sendOTP(phone: string, code: string): Promise<boolean> {
  try {
    const response = await axios.post(`${MELIPAYAMAK_API_URL}/send/simple`, {
      username: MELIPAYAMAK_USERNAME,
      password: MELIPAYAMAK_PASSWORD,
      to: phone,
      from: '50004001166', // Premufy SMS number
      text: `کد تایید Premufy: ${code}\nاین کد ۵ دقیقه معتبر است.`,
    });

    return response.data?.strRetStatus === 'Ok';
  } catch (error) {
    console.error('SMS sending error:', error);
    return false;
  }
}

export async function sendNotification(phone: string, message: string): Promise<boolean> {
  try {
    const response = await axios.post(`${MELIPAYAMAK_API_URL}/send/simple`, {
      username: MELIPAYAMAK_USERNAME,
      password: MELIPAYAMAK_PASSWORD,
      to: phone,
      from: '50004001166',
      text: message,
    });

    return response.data?.strRetStatus === 'Ok';
  } catch (error) {
    console.error('SMS notification error:', error);
    return false;
  }
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

