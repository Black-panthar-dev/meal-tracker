/**
 * Serverless function to analyze food images using OpenAI Vision.
 */
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'No image data provided' });
  }

  try {
    // Remove header from base64 string
    const base64Data = image.split(',')[1];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Identify the food in this image. Estimate the calories, protein, carbs, and fat for a standard serving. Return ONLY a JSON object: {"name": "food name", "calories": "number", "protein": "number", "carbs": "number", "fat": "number", "notes": "brief description"}' },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Data}` } },
            ],
          },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    const result = await response.json();
    const analysis = JSON.parse(result.choices[0].message.content);

    res.status(200).json(analysis);
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
};