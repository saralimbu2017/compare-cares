require './main'

map("/api/v1") { run Api::V1 }

map("/app") do
  use Rack::Static, urls: ["/assets", "/favicon.svg"], root: "frontend/dist"
  run ->(_env) { [200, { "content-type" => "text/html" }, [File.read("frontend/dist/index.html")]] }
end

run CompareCares
