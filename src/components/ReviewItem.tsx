import RatingStars from "@/components/RatingStars";

type Props = {
    author: string;
    rating: number;
    comment: string | null;
};

export default function ReviewItem({ author, rating, comment }: Props) {
    return (
        <li className="rounded border p-3">
            <p className="font-semibold">
                {author} <RatingStars rating={rating} />
            </p>
            {comment && <p className="text-sm text-gray-700">{comment}</p>}
        </li>
    );
}
