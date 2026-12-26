require_relative "../../serializers/home_listing_serializer"

module Api
  module Accounts
    def self.registered(app)
      app.get "/me" do
        cache_control :no_store
        render_json(session_body)
      end

      app.get "/my-homes" do
        require_login
        cache_control :no_store
        homes = AgedCare.where(user: current_user)
                        .includes(:user, :services)
                        .order(created_at: :desc, id: :desc)
        render_json(homes: homes.map { |h| HomeListingSerializer.call(h) })
      end

      app.post "/session" do
        details = json_params
        user = User.find_by(email: details["email"].to_s.downcase.strip)
        unless user&.authenticate(details["password"].to_s)
          render_error("invalid_credentials", "Invalid email or password", status: 401)
        end

        # Checked after the password, so it can't reveal who has an account.
        unless user.admin? || user.account_type == details["account_type"]
          render_error("wrong_account_type",
                       "This is #{user.account_type_label} account. " \
                       "Change the account type, then log in again.", status: 422)
        end

        start_session_for(user)
        render_json(session_body)
      end

      app.delete "/session" do
        session.clear
        halt 204
      end

      app.post "/users" do
        details = json_params
        account_type = details["account_type"].to_s

        unless %w[general home].include?(account_type)
          render_error("validation_failed", "Account type must be general or home", status: 422)
        end

        if account_type == "general"
          user = User.new(
            email: details["email"].to_s,
            password: details["password"].to_s,
            name: details["name"].to_s
          )
          begin
            unless user.save(context: :general_sign_up)
              render_error("validation_failed", user.errors.full_messages.to_sentence,
                           status: 422)
            end
          rescue ActiveRecord::RecordNotUnique
            render_error("validation_failed", "Email has already been taken", status: 422)
          end
        else
          home_data = details["home"]
          render_error("validation_failed", "Home must be a JSON object", status: 422) unless home_data.is_a?(Hash)

          signup = HomeSignUp.new(
            { "email" => details["email"].to_s, "password" => details["password"].to_s,
              "account_type" => "home" },
            {
              "name" => home_data["name"],
              "location" => home_data["suburb"],
              "street_address" => home_data["street_address"],
              "cost_cents" => home_data["cost_cents"],
              "services" => home_data["services"]
            }
          )
          user = signup.save
          render_error("validation_failed", signup.errors.to_sentence, status: 422) unless user
        end

        start_session_for(user)
        render_json(session_body, 201)
      end
    end
  end
end
