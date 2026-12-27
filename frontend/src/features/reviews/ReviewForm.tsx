import { type FormEvent, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "react-router";
import { ApiError, addReview } from "../../api/client";
import { Button } from "../../components/button";
import { useCurrentUser } from "../auth/useCurrentUser";

interface ReviewFormProps {
  facilityId: number;
}

export function ReviewForm({ facilityId }: ReviewFormProps) {
  const { data: user, isPending } = useCurrentUser();
  const queryClient = useQueryClient();
  const location = useLocation();
  const [body, setBody] = useState("");
  const [bodyError, setBodyError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [posted, setPosted] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState("");
  const [loginExpired, setLoginExpired] = useState(false);
  const [csrfExpired, setCsrfExpired] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const thanksRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (posted && thanksRef.current) {
      thanksRef.current.focus();
    }
  }, [posted]);

  if (isPending) return null;

  if (posted) {
    return (
      <p ref={thanksRef} tabIndex={-1} className="text-sm text-ink">
        Thanks, your review is posted.
      </p>
    );
  }

  if (alreadyReviewed) {
    return <p className="text-sm text-ink">{alreadyReviewed}</p>;
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return (
      <p className="text-sm text-muted">
        <Link to={`/login?next=${next}`} className="text-navy underline">
          Log in
        </Link>{" "}
        as a general user to write a review.
      </p>
    );
  }

  if (user.account_type !== "general") {
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBodyError("");
    setLoginExpired(false);
    setCsrfExpired(false);
    setSubmitError("");

    if (!body.trim()) {
      setBodyError("Write something before you post");
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      await addReview(facilityId, body);
      await queryClient.invalidateQueries({
        queryKey: ["reviews", facilityId],
      });
      setPosted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "already_reviewed") {
          setAlreadyReviewed(err.message);
        } else if (err.status === 401) {
          setLoginExpired(true);
        } else if (err.status === 403 && err.code === "invalid_csrf_token") {
          setCsrfExpired(true);
        } else {
          setSubmitError(err.message);
        }
      } else {
        setSubmitError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate>
      <div className="mb-2">
        <label
          htmlFor={`review-body-${facilityId}`}
          className="mb-1 block text-sm font-semibold text-ink"
        >
          Write a review
        </label>
        <textarea
          id={`review-body-${facilityId}`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={1000}
          rows={4}
          className="block w-full rounded-lg border border-field px-3 py-2 text-base text-ink"
          aria-describedby={
            bodyError ? `review-error-${facilityId}` : undefined
          }
          aria-invalid={bodyError ? true : undefined}
        />
        {bodyError && (
          <p
            id={`review-error-${facilityId}`}
            role="alert"
            className="mt-1 text-sm text-danger"
          >
            {bodyError}
          </p>
        )}
      </div>
      <p className="mb-1 text-xs text-muted">
        {user.name
          ? `${user.name} will be shown.`
          : `Your review will be shown as from "Compare Cares user".`}
      </p>
      <p className="mb-3 text-xs text-muted">{body.length} / 1,000</p>
      {loginExpired && (
        <p role="alert" className="mb-2 text-sm text-danger">
          Your session has expired.{" "}
          <Link
            to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
            className="underline"
          >
            Log in again
          </Link>
        </p>
      )}
      {csrfExpired && (
        <p role="alert" className="mb-2 text-sm text-danger">
          Your session has expired. Please try again.
        </p>
      )}
      {submitError && (
        <p role="alert" className="mb-2 text-sm text-danger">
          {submitError}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Posting…" : "Post review"}
      </Button>
    </form>
  );
}
