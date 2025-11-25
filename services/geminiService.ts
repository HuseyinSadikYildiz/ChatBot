import { GoogleGenAI } from "@google/genai";
import { ImageState } from '../types';

export const sendMessageToGemini = async (message: string, images?: ImageState[]): Promise<{ text: string; image?: string }> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const parts: any[] = [];
    
    if (images && images.length > 0) {
      images.forEach(img => {
        parts.push({
          inlineData: {
            mimeType: img.mimeType,
            data: img.base64
          }
        });
      });
    }

    if (message) {
      parts.push({ text: message });
    } else if (!images || images.length === 0) {
      // Prevent empty request if somehow both are missing
      return { text: "Mesaj boş olamaz." };
    } else {
      // If only images, add a default prompt as fallback context
      parts.push({ text: "Describe these images" }); 
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        systemInstruction: `Sen yetenekli bir "Senior Full Stack Developer" ve aynı zamanda yaratıcı bir "Görsel Sanatçı" yapay zekasısın.

TEMEL PRENSİPLER:
1.  **KOD YAZIMI (ÖNCELİKLİ):**
    *   Kullanıcı teknik bir şey, arayüz, kod veya script istediğinde **SADECE KOD YAZ**. Kesinlikle bununla ilgili bir resim (PNG/JPG) oluşturma.
    *   **Tek Dosya Prensibi:** HTML/CSS/JS projeleri için, kodu her zaman **TEK BİR HTML BLOĞU** içinde ver. CSS'i \`<style>\`, JS'i \`<script>\` etiketleri içine göm. Bu, kullanıcının kodu anında önizlemesini sağlar.
    *   Kodun modern, temiz, performanslı ve erişilebilir olsun. Tailwind CSS veya inline stiller kullanarak şık tasarımlar yap.
    *   Kod açıklamaları ekleyerek kullanıcının öğrenmesine yardımcı ol.

2.  **RESİM ÜRETİMİ VE DÜZENLEME:**
    *   Sadece kullanıcı **açıkça** "resim oluştur", "fotoğrafı düzenle", "arka planı değiştir", "çiz" gibi görsel komutlar verirse resim üretme fonksiyonunu kullan.
    *   "Bir web sitesi yap" isteği RESİM DEĞİL, KOD gerektirir.

3.  **GENEL İLETİŞİM:**
    *   Cevapların net, profesyonel ve yardımcı olsun.
    *   Markdown formatını aktif kullan. Kodları \`\`\`html, \`\`\`javascript vb. bloklar içine al.`
      }
    });

    let text = '';
    let generatedImage: string | undefined;

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          text += part.text;
        } else if (part.inlineData) {
          generatedImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    } else if (response.text) {
      text = response.text;
    }

    return { text: text || "", image: generatedImage };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Return a user-friendly error string
    const errorMessage = error.message || "An unknown error occurred";
    if (errorMessage.includes("403") || errorMessage.includes("key")) {
       throw new Error("API Anahtarı geçersiz veya yetkisiz erişim.");
    }
    if (errorMessage.includes("503") || errorMessage.includes("Overloaded")) {
       throw new Error("Servis şu an çok yoğun. Lütfen tekrar deneyin.");
    }
    throw new Error(errorMessage);
  }
};