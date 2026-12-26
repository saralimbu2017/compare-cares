class AgedCare < ActiveRecord::Base
  belongs_to :user, optional: true
  has_many :aged_care_services, dependent: :destroy
  has_many :services, through: :aged_care_services

  validates :name, presence: true, length: { maximum: 200 }
  validates :location, presence: true, length: { maximum: 200 }
  validates :street_address, length: { maximum: 200 }, allow_blank: true
  CURRENCIES = %w[AUD].freeze

  validates :cost_cents, presence: { message: "must be a dollar amount, like 1234.56" },
                         numericality: { only_integer: true, greater_than_or_equal_to: 0, allow_nil: true }
  validates :cost_cents, numericality: { less_than_or_equal_to: 10_000_000_000 },
                         if: :cost_cents_changed?
  validates :currency, inclusion: { in: CURRENCIES }

  scope :approved, -> { where(status: "approved") }

  # Error messages say "Cost …" not "Cost cents …", and "Suburb" not "Location".
  def self.human_attribute_name(attribute, options = {})
    case attribute.to_s
    when "cost_cents" then "Cost"
    when "location"   then "Suburb"
    else super
    end
  end
end
