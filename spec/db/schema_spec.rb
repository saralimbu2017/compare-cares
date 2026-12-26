# Checks the rules the database itself enforces, independent of model
# validations. insert_all skips validations, so these hit PostgreSQL directly.
RSpec.describe "Database schema" do
  let(:connection) { ActiveRecord::Base.connection }

  it "rejects a facility without a name" do
    expect { AgedCare.insert_all([{ name: nil, location: "North Melbourne", cost_cents: 0 }]) }
      .to raise_error(ActiveRecord::NotNullViolation)
  end

  it "rejects a facility without a location" do
    expect { AgedCare.insert_all([{ name: "No Suburb Care", location: nil, cost_cents: 0 }]) }
      .to raise_error(ActiveRecord::NotNullViolation)
  end

  it "rejects a negative cost" do
    expect { AgedCare.insert_all([{ name: "Cheap Care", location: "Carlton", cost_cents: -1 }]) }
      .to raise_error(ActiveRecord::StatementInvalid, /aged_cares_cost_cents_not_negative/)
  end

  it "rejects two users with the same email" do
    create_user(email: "sara@example.com")
    expect { User.insert_all!([{ email: "sara@example.com", password_digest: "x" }]) }
      .to raise_error(ActiveRecord::RecordNotUnique)
  end

  it "rejects a facility owned by a user that does not exist" do
    expect { AgedCare.insert_all([{ name: "Ghost Care", location: "Carlton", cost_cents: 0, user_id: 999_999 }]) }
      .to raise_error(ActiveRecord::InvalidForeignKey)
  end

  it "removes a facility's service links when the facility is deleted" do
    facility = create_aged_care(services: Service.where(name: %w[Food Gym]).to_a)
    AgedCare.where(id: facility.id).delete_all # skips callbacks, so the foreign key does the work
    expect(AgedCareService.where(aged_care_id: facility.id)).to be_empty
  end

  it "has an optional street_address on facilities" do
    column = connection.columns(:aged_cares).find { |c| c.name == "street_address" }
    expect(column).not_to be_nil
    expect(column.null).to be(true)
  end

  it "indexes LOWER(location) for suburb search" do
    index = connection.indexes(:aged_cares).find { |i| i.name == "index_aged_cares_on_lower_location" }
    expect(index&.columns).to eq("lower((location)::text)")
  end

  it "has the fixed list of services" do
    expect(Service.order(:id).pluck(:name)).to eq(Service::NAMES)
  end

  it "stores money as integer cents with a currency, never as a float" do
    columns = connection.columns(:aged_cares).index_by(&:name)
    expect(columns["cost_cents"]).to have_attributes(sql_type: "bigint", null: false)
    expect(columns["currency"]).to have_attributes(default: "AUD", null: false)
    expect(columns.values.map(&:type)).not_to include(:float)
  end

  it "rejects a currency that isn't a 3-letter code" do
    expect { AgedCare.insert_all([{ name: "X", location: "Carlton", cost_cents: 1, currency: "dollars" }]) }
      .to raise_error(ActiveRecord::StatementInvalid)
  end

  it "rejects a second review from the same user for the same home" do
    user = create_user
    home = create_aged_care
    now  = Time.now
    Review.insert_all!([{ aged_care_id: home.id, user_id: user.id, body: "Great", created_at: now, updated_at: now }])
    expect {
      Review.insert_all!([{ aged_care_id: home.id, user_id: user.id, body: "Also great", created_at: now, updated_at: now }])
    }.to raise_error(ActiveRecord::RecordNotUnique)
  end

  it "rejects a review with an empty body" do
    user = create_user
    home = create_aged_care
    now  = Time.now
    expect {
      Review.insert_all!([{ aged_care_id: home.id, user_id: user.id, body: "", created_at: now, updated_at: now }])
    }.to raise_error(ActiveRecord::StatementInvalid, /reviews_body_length/)
  end
end
