class AgedCare < ActiveRecord::Base
  belongs_to :user, optional: true
  has_many :aged_care_services, dependent: :delete_all
  has_many :services, through: :aged_care_services

  validates :name, presence: true
  validates :location, presence: true
  validates :cost, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
end
