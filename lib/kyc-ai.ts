// KYC AI Verification using OpenAI Vision API or Replicate

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN || '';

export interface KycVerificationResult {
  success: boolean;
  score: number; // 0-100
  isVerified: boolean;
  error?: string;
}

export async function verifyKycWithAI(cardImageUrl: string, selfieImageUrl: string): Promise<KycVerificationResult> {
  // Try OpenAI Vision API first, fallback to Replicate if not available
  if (OPENAI_API_KEY) {
    return verifyWithOpenAI(cardImageUrl, selfieImageUrl);
  } else if (REPLICATE_API_TOKEN) {
    return verifyWithReplicate(cardImageUrl, selfieImageUrl);
  } else {
    // Fallback: Manual verification required (return pending)
    return {
      success: true,
      score: 0,
      isVerified: false,
    };
  }
}

async function verifyWithOpenAI(cardImageUrl: string, selfieImageUrl: string): Promise<KycVerificationResult> {
  try {
    const axios = (await import('axios')).default;
    
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4-vision-preview',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Please verify if the person in the selfie matches the person in the ID card. Return a JSON with: {"match": true/false, "confidence": 0-100, "reason": "explanation"}.',
              },
              {
                type: 'image_url',
                image_url: { url: cardImageUrl },
              },
              {
                type: 'image_url',
                image_url: { url: selfieImageUrl },
              },
            ],
          },
        ],
        max_tokens: 300,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
      }
    );

    const result = JSON.parse(response.data.choices[0].message.content);
    const score = result.confidence || 0;

    return {
      success: true,
      score,
      isVerified: result.match && score >= 80,
    };
  } catch (error: any) {
    console.error('OpenAI KYC verification error:', error);
    return {
      success: false,
      score: 0,
      isVerified: false,
      error: error.message,
    };
  }
}

async function verifyWithReplicate(cardImageUrl: string, selfieImageUrl: string): Promise<KycVerificationResult> {
  try {
    const axios = (await import('axios')).default;
    
    const response = await axios.post(
      'https://api.replicate.com/v1/predictions',
      {
        version: 'a977773c8f7e8a89e1b5a4c6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6',
        input: {
          image1: cardImageUrl,
          image2: selfieImageUrl,
        },
      },
      {
        headers: {
          Authorization: `Token ${REPLICATE_API_TOKEN}`,
        },
      }
    );

    // Poll for result
    let result = response.data;
    while (result.status === 'starting' || result.status === 'processing') {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const statusResponse = await axios.get(result.urls.get, {
        headers: {
          Authorization: `Token ${REPLICATE_API_TOKEN}`,
        },
      });
      result = statusResponse.data;
    }

    if (result.status === 'succeeded') {
      const similarity = result.output.similarity || 0;
      const score = similarity * 100;

      return {
        success: true,
        score,
        isVerified: score >= 80,
      };
    }

    return {
      success: false,
      score: 0,
      isVerified: false,
      error: 'Verification failed',
    };
  } catch (error: any) {
    console.error('Replicate KYC verification error:', error);
    return {
      success: false,
      score: 0,
      isVerified: false,
      error: error.message,
    };
  }
}

