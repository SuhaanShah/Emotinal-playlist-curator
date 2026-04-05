import { NextResponse } from 'next/server';

export async function POST(request) {
    if (!process.env.GROQ_API_KEY) {
        return NextResponse.json(
            { success: false, error: 'GROQ_API_KEY is not configured.' },
            { status: 500 }
        );
    }

    try {
        const { imageBase64, manualMood } = await request.json();

        let emotion = manualMood || 'neutral';
        let emotionRaw = `a ${emotion} expression`;

        // ── Vision detection (only if no manual mood) ───────────────────────
        if (!manualMood && imageBase64) {
            try {
                const visionRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
                        max_tokens: 200,
                        temperature: 0.1,
                        messages: [
                            {
                                role: 'user',
                                content: [
                                    {
                                        type: 'image_url',
                                        image_url: {
                                            url: `data:image/jpeg;base64,${imageBase64}`,
                                        },
                                    },
                                    {
                                        type: 'text',
                                        text: `Look at this person's face carefully. What emotion are they showing?

You MUST respond with ONLY this JSON object and nothing else:
{"emotion":"happy","description":"smiling broadly with bright eyes"}

The emotion field must be one of these exact words only:
happy, sad, angry, surprised, fearful, disgusted, neutral, excited, calm, melancholic

Pick the one that best matches what you see. If unsure, pick the closest match — do NOT default to neutral unless the face is truly expressionless.`,
                                    },
                                ],
                            },
                        ],
                    }),
                });

                const visionData = await visionRes.json();

                if (!visionRes.ok) {
                    console.error('Vision API error:', JSON.stringify(visionData));
                    // fall through to playlist with neutral
                } else {
                    const content = visionData?.choices?.[0]?.message?.content?.trim() || '';
                    console.log('Vision raw response:', content);

                    // Strip any markdown/extra text
                    const jsonMatch = content.match(/\{[\s\S]*?\}/);
                    if (jsonMatch) {
                        const parsed = JSON.parse(jsonMatch[0]);
                        const validEmotions = ['happy', 'sad', 'angry', 'surprised', 'fearful', 'disgusted', 'neutral', 'excited', 'calm', 'melancholic'];
                        if (parsed.emotion && validEmotions.includes(parsed.emotion.toLowerCase())) {
                            emotion = parsed.emotion.toLowerCase();
                            emotionRaw = parsed.description || `a ${emotion} expression`;
                        }
                    }
                }
            } catch (visionErr) {
                console.error('Vision step failed:', visionErr.message);
                // Continue with neutral
            }
        }

        // ── Playlist generation ──────────────────────────────────────────────
        const playlistRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                max_tokens: 1400,
                temperature: 0.85,
                response_format: { type: 'json_object' },
                messages: [
                    {
                        role: 'user',
                        content: `You are a world-class music curator. The user is feeling "${emotion}" (${emotionRaw}).

Create a deeply personalised 6-track playlist for this exact emotion.

Return ONLY a JSON object:
{
  "emotion": "${emotion}",
  "playlist_title": "Creative evocative playlist name (5-7 words)",
  "mood_description": "2 sentences about this emotional state and why these songs fit perfectly",
  "tracks": [
    {
      "title": "Exact Song Title",
      "artist": "Artist Name",
      "genre": "Genre",
      "description": "One sentence why this song perfectly matches this specific mood",
      "duration": "3:42",
      "energy": "high"
    }
  ],
  "transition_message": "A poetic one-sentence message about how this playlist accompanies or shifts their mood"
}

Rules:
- Exactly 6 tracks, all real well-known songs
- energy must be "high", "medium", or "low"
- Durations between 2:30 and 5:30
- happy/excited: high energy throughout
- sad/melancholic: start validating then shift hopeful
- angry: powerful release then wind down
- calm/neutral: peaceful introspective
- Make each track description specific to "${emotion}" not generic`,
                    },
                ],
            }),
        });

        const playlistData = await playlistRes.json();
        if (!playlistRes.ok) {
            throw new Error(playlistData?.error?.message || 'Playlist generation failed.');
        }

        const raw = playlistData?.choices?.[0]?.message?.content?.trim() || '';
        let playlist;
        try {
            playlist = JSON.parse(raw);
        } catch {
            throw new Error('Could not parse playlist. Please try again.');
        }

        return NextResponse.json({ success: true, emotion, playlist });
    } catch (err) {
        console.error('Mood API error:', err);
        return NextResponse.json(
            { success: false, error: err.message || 'Something went wrong. Please try again.' },
            { status: 500 }
        );
    }
}