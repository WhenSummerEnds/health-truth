// ============================================================================
// HealthTruth V2 - 查询输入组件
// ============================================================================

import React, { useState, useRef } from 'react';

interface QueryInputProps {
  onSubmit: (query: string, imageBase64?: string, mimeType?: string) => void;
  isLoading: boolean;
  maxImageSize?: number; // MB
}

export const QueryInput: React.FC<QueryInputProps> = ({
  onSubmit,
  isLoading,
  maxImageSize = 10,
}) => {
  const [query, setQuery] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // 检查文件大小
      if (file.size > maxImageSize * 1024 * 1024) {
        alert(`图片大小不能超过 ${maxImageSize}MB`);
        return;
      }

      setSelectedImage(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() && !selectedImage) return;

    let base64: string | undefined;
    let mime: string | undefined;

    if (selectedImage) {
      base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          const parts = result.split(',');
          resolve(parts[1] || '');
        };
        reader.onerror = reject;
        reader.readAsDataURL(selectedImage);
      });
      mime = selectedImage.type;
    }

    onSubmit(query, base64, mime);
  };

  return (
    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-gray-200 p-6 transition-all focus-within:ring-2 focus-within:ring-medical-500 focus-within:ring-opacity-50">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Text Input */}
        <div>
          <label htmlFor="query-input" className="block text-sm font-medium text-gray-700 mb-2">
            输入传言或健康信息
          </label>
          <textarea
            id="query-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="例如：每天喝柠檬水可以治疗癌症吗？"
            className="w-full h-32 p-4 rounded-xl bg-gray-50 border-gray-200 border focus:bg-white focus:border-medical-500 focus:outline-none transition-colors resize-none text-gray-800 placeholder-gray-400"
          />
        </div>

        {/* Image Upload Area */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            上传截图（可选）
          </label>

          {!imagePreview ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center transition-colors group cursor-pointer hover:border-medical-400 hover:bg-medical-50"
            >
              <svg className="w-10 h-10 mb-2 text-gray-400 group-hover:text-medical-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm text-gray-500 group-hover:text-medical-600 transition-colors">
                点击上传图片
              </span>
              <span className="text-xs text-gray-400 mt-1">
                支持 JPG、PNG，最大 {maxImageSize}MB
              </span>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-gray-200 inline-block group">
              <img src={imagePreview} alt="Preview" className="h-48 object-cover max-w-full" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors backdrop-blur-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading || (!query.trim() && !selectedImage)}
            className={`w-full py-3.5 px-4 rounded-xl text-white font-semibold text-lg shadow-md transition-all flex items-center justify-center gap-2
              ${isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-medical-600 hover:bg-medical-700 hover:shadow-lg active:scale-[0.99]'}
            `}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                正在分析中...
              </>
            ) : (
              '开始鉴别'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
