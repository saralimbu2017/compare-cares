class AgedCare < ActiveRecord::Base
  belongs_to :user, optional: true
  has_many :aged_care_services, dependent: :destroy
  has_many :services, through: :aged_care_services

  validates :name, presence: true
  validates :location, presence: true
  validates :cost_cents, numericality: { greater_than_or_equal_to: 0, only_integer: true }, allow_nil: true
  validates :currency, format: { with: /\A[A-Z]{3}\z/ }, allow_nil: true
end
