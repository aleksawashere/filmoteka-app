// ocena kao zvezdice: 4 → ★★★★☆
export default function RatingStars({ rating }: { rating: number }) {
    return (
        <span className="text-yellow-500" title={`${rating}/5`}>
            {"★".repeat(rating) + "☆".repeat(5 - rating)}
        </span>
    );
}
