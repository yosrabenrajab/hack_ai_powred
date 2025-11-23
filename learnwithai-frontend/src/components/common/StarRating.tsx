import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
    value: number;
    onChange: (value: number) => void;
    disabled?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({ value, onChange, disabled = false }) => {
    const [hoverValue, setHoverValue] = useState(0);

    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => {
                const isActive = star <= (hoverValue || value);
                return (
                    <button
                        key={star}
                        type="button"
                        onClick={() => !disabled && onChange(star)}
                        onMouseEnter={() => !disabled && setHoverValue(star)}
                        onMouseLeave={() => !disabled && setHoverValue(0)}
                        disabled={disabled}
                        className="transition-all hover:scale-110 disabled:cursor-not-allowed"
                        aria-label={`Rate ${star} stars`}
                    >
                        <Star
                            className={`w-8 h-8 transition-colors ${isActive
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'fill-none text-gray-300 dark:text-gray-600'
                                }`}
                        />
                    </button>
                );
            })}
        </div>
    );
};
