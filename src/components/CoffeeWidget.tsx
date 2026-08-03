'use client';

import { useState } from 'react';
import { COFFEE_PRICE } from '@/data/mockData';

type CoffeeWidgetProps = {
  onSupport: (amount: number, message: string) => void;
};

export default function CoffeeWidget({ onSupport }: CoffeeWidgetProps) {
  const [selectedAmount, setSelectedAmount] = useState<number>(1);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);

  const coffeeCount = isCustom ? (parseInt(customAmount) || 1) : selectedAmount;
  const total = coffeeCount * COFFEE_PRICE;

  const handleSupport = () => {
    onSupport(coffeeCount, message);
    setMessage('');
    setSelectedAmount(1);
    setIsCustom(false);
    setCustomAmount('');
  };

  const presets = [1, 3, 5];

  return (
    <div className="bg-white rounded-3xl shadow-lg p-6 md:p-8 border border-[#FFDD57]/20">
      <div className="flex items-center gap-2">
        <span className="text-2xl">☕</span>
        <h2 className="text-xl md:text-2xl font-bold text-[#3D2C1E]">Buy me a coffee</h2>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-[#8B7355] mb-3">Choose amount</p>
        <div className="flex gap-3">
          {presets.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => {
                setSelectedAmount(amount);
                setIsCustom(false);
              }}
              className={`px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 cursor-pointer ${
                !isCustom && selectedAmount === amount
                  ? 'bg-[#FFDD57] text-[#3D2C1E] shadow-md scale-105'
                  : 'bg-[#FFF8F0] text-[#8B7355] hover:bg-[#FFDD57]/20'
              }`}
            >
              ☕ ×{amount}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsCustom(true)}
            className={`px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 cursor-pointer ${
              isCustom
                ? 'bg-[#FFDD57] text-[#3D2C1E] shadow-md scale-105'
                : 'bg-[#FFF8F0] text-[#8B7355] hover:bg-[#FFDD57]/20'
            }`}
          >
            ✏️ Custom
          </button>
        </div>
        {isCustom && (
          <div className="flex items-center gap-2 mt-3">
            <span>☕ ×</span>
            <input
              type="number"
              min="1"
              max="100"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="w-20 px-3 py-2 rounded-xl border-2 border-[#FFDD57]/30 focus:border-[#FFDD57] focus:outline-none text-center font-semibold text-[#3D2C1E] bg-[#FFF8F0]"
            />
          </div>
        )}
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-[#8B7355] mb-2">Leave a message (optional)</p>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          placeholder="Say something nice… 💬"
          className="w-full px-4 py-3 rounded-2xl border-2 border-[#FFDD57]/20 focus:border-[#FFDD57] focus:outline-none resize-none bg-[#FFF8F0] text-[#3D2C1E]"
        />
      </div>

      <button
        type="button"
        onClick={handleSupport}
        className="mt-6 w-full py-4 rounded-2xl font-bold text-lg transition-all duration-200 cursor-pointer bg-gradient-to-r from-[#FFDD57] to-[#FFB347] text-[#3D2C1E] hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
      >
        ☕ Support ${total}
      </button>
    </div>
  );
}
