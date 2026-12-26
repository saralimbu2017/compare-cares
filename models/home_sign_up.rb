class HomeSignUp
  SERVICES_ERROR = "Services include one we don't know".freeze

  attr_reader :errors

  def initialize(user_attrs, home_attrs)
    service_names = home_attrs.delete("services")
    @services = resolve_services(service_names)
    @user = User.new(user_attrs)
    @home = AgedCare.new(home_attrs)
    @errors = []
  end

  def save
    all_messages = collect_errors
    if all_messages.any?
      @errors = all_messages
      return nil
    end

    persist_records
    @user
  rescue ActiveRecord::RecordNotUnique
    @errors = ["Email has already been taken"]
    nil
  end

  private

  def collect_errors
    @user.valid?
    @home.valid?
    @home.errors.add(:street_address, :blank) if @home.street_address.blank?

    messages = @user.errors.full_messages + @home.errors.full_messages
    messages << SERVICES_ERROR if @services == :unknown
    messages
  end

  def persist_records
    @home.rating = @services.size
    ActiveRecord::Base.transaction do
      @user.save!
      @home.user = @user
      @home.services = @services
      @home.save!
    end
  end

  def resolve_services(names)
    return [] if names.nil?
    return :unknown unless names.is_a?(Array)

    unique_names = names.map(&:to_s).uniq
    found = Service.where(name: unique_names).to_a
    found.size == unique_names.size ? found : :unknown
  end
end
