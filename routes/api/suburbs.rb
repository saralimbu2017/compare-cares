module Api
  # Suburb names for a search box.
  module Suburbs
    def self.registered(app)
      app.get "/suburbs" do
        q = params[:q].to_s.strip
        render_json(suburbs: []) if q.empty?

        suburbs = AgedCare.approved
                          .select('MIN(location COLLATE "C") AS location')
                          .group("LOWER(location)")
                          .where("location ILIKE ?", "%#{AgedCare.sanitize_sql_like(q)}%")
                          .order(Arel.sql('LOWER(location) COLLATE "C"'))
                          .limit(6)
                          .map(&:location)
        render_json(suburbs: suburbs)
      end
    end
  end
end
