require_relative "../../serializers/review_serializer"

module Api
  module Reviews
    def self.registered(app)
      app.get "/facilities/:id/reviews", mustermann_opts: { capture: { id: /\d+/ } } do
        home = AgedCare.approved.find_by(id: params[:id])
        render_error("not_found", "Not found", status: 404) unless home

        reviews = Review.includes(:user).where(aged_care: home).order(created_at: :desc, id: :desc)
        render_json(reviews: reviews.map { |r| ReviewSerializer.call(r) })
      end

      app.post "/facilities/:id/reviews", mustermann_opts: { capture: { id: /\d+/ } } do
        require_general_user

        home = AgedCare.approved.find_by(id: params[:id])
        render_error("not_found", "Not found", status: 404) unless home

        render_error("not_allowed", "You can't review a home you own", status: 403) if home.user_id == current_user.id

        details = json_params

        if Review.exists?(aged_care: home, user: current_user)
          render_error("already_reviewed", "You have already reviewed this home", status: 422)
        end

        review = Review.new(aged_care: home, user: current_user, body: details["body"].to_s)

        begin
          saved = review.save
        rescue ActiveRecord::RecordNotUnique
          render_error("already_reviewed", "You have already reviewed this home", status: 422)
        end

        render_error("validation_failed", review.errors.full_messages.to_sentence, status: 422) unless saved

        render_json(ReviewSerializer.call(review), 201)
      end
    end
  end
end
