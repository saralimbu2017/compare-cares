class AgedCare < ActiveRecord::Base
  belongs_to :user, optional: true
  has_many :aged_care_services, dependent: :destroy
  has_many :services, through: :aged_care_services

  validates :name, presence: true
  validates :location, presence: true
  CURRENCIES = %w[AUD].freeze

  validates :cost_cents, presence: { message: "must be a dollar amount, like 1234.56" },
                         numericality: { only_integer: true, greater_than_or_equal_to: 0, allow_nil: true }
  validates :currency, inclusion: { in: CURRENCIES }

  scope :approved, -> { where(status: "approved") }

  # Error messages say "Cost …", not "Cost cents …".
  def self.human_attribute_name(attribute, options = {})
    attribute.to_s == "cost_cents" ? "Cost" : super
  end
end
