import { useReviews } from "./useReviews";
import { ReviewForm } from "./ReviewForm";

interface ReviewSectionProps {
  facilityId: number;
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ReviewSection({ facilityId }: ReviewSectionProps) {
  const { data: reviews, isError, refetch } = useReviews(facilityId);

  const sorted = reviews
    ? [...reviews].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
    : [];

  return (
    <section aria-labelledby={`reviews-heading-${facilityId}`}>
      <h3
        id={`reviews-heading-${facilityId}`}
        className="mb-4 font-display text-lg font-bold text-ink"
      >
        Reviews ({reviews?.length ?? 0})
      </h3>

      <div className="mb-6">
        <ReviewForm facilityId={facilityId} />
      </div>

      {isError ? (
        <div>
          <p className="mb-2 text-sm text-muted">
            We couldn&apos;t load the reviews right now.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="text-sm text-action underline"
          >
            Try again
          </button>
        </div>
      ) : reviews && reviews.length === 0 ? (
        <p className="text-sm text-muted">No reviews yet.</p>
      ) : (
        <ul className="space-y-4">
          {sorted.map((review) => (
            <li key={review.id} className="border-t border-line pt-4">
              <p className="mb-1 text-xs font-semibold text-ink">
                {review.author_name}{" "}
                <span className="font-normal text-muted">
                  {formatDate(review.created_at)}
                </span>
              </p>
              <p className="whitespace-pre-line text-sm text-ink">
                {review.body}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
