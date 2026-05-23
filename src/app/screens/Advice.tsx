import { useState } from "react";
import {
  MapPin,
  Star,
  Phone,
  MessageCircle,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import ChatModal from "../components/ChatModal";

interface Expert {
  id: string;
  name: string;
  specialty: string;
  location: string;
  price: string;
  rating: number;
  reviews: number;
  available: boolean;
  image: string;
}

const EXPERTS: Expert[] = [
  {
    id: "1",
    name: "Dr. John Kamau",
    specialty: "Crop Management",
    location: "Nairobi",
    price: "KSh 500/consultation",
    rating: 4.8,
    reviews: 124,
    available: true,
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400",
  },
  {
    id: "2",
    name: "Sarah Wanjiku",
    specialty: "Pest Control",
    location: "Kiambu",
    price: "KSh 400/consultation",
    rating: 4.9,
    reviews: 98,
    available: true,
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
  },
  {
    id: "3",
    name: "Peter Omondi",
    specialty: "Soil Health",
    location: "Nakuru",
    price: "KSh 600/consultation",
    rating: 4.7,
    reviews: 76,
    available: false,
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
  },
  {
    id: "4",
    name: "Mary Njeri",
    specialty: "Organic Farming",
    location: "Nairobi",
    price: "KSh 550/consultation",
    rating: 4.9,
    reviews: 142,
    available: true,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
  },
];

export default function Advice() {
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");
  const [showChatModal, setShowChatModal] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null);

  const filteredExperts = EXPERTS.filter((expert) => {
    if (selectedLocation !== "all" && expert.location !== selectedLocation) {
      return false;
    }

    if (
      selectedSpecialty !== "all" &&
      expert.specialty !== selectedSpecialty
    ) {
      return false;
    }

    return true;
  });

  const handleCall = (expert: Expert) => {
    toast.success(`Calling ${expert.name}...`);
  };

  const handleOpenChat = (expert: Expert) => {
    setSelectedExpert(expert);
    setShowChatModal(true);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white px-4 py-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Expert Advice
        </h1>
        <p className="text-gray-600">Connect with farming specialists</p>
      </div>

      <div className="px-4 py-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className="w-full py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
        >
          <Filter className="w-5 h-5" />
          Filter Experts
        </button>

        {showFilters && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="all">All Locations</option>
                <option value="Nairobi">Nairobi</option>
                <option value="Kiambu">Kiambu</option>
                <option value="Nakuru">Nakuru</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialty
              </label>

              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="all">All Specialties</option>
                <option value="Crop Management">Crop Management</option>
                <option value="Pest Control">Pest Control</option>
                <option value="Soil Health">Soil Health</option>
                <option value="Organic Farming">Organic Farming</option>
              </select>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {filteredExperts.map((expert) => (
            <div
              key={expert.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100"
            >
              <div className="p-4">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full overflow-hidden flex-shrink-0">
                    <img
                      src={expert.image}
                      alt={expert.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1">
                      {expert.name}
                    </h3>

                    <p className="text-green-600 font-medium text-sm mb-2">
                      {expert.specialty}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{expert.location}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">
                          {expert.rating} ({expert.reviews})
                        </span>
                      </div>
                    </div>
                  </div>

                  {expert.available && (
                    <div className="flex-shrink-0">
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                        Available
                      </span>
                    </div>
                  )}
                </div>

                <div className="mb-4 p-3 bg-gray-50 rounded-xl">
                  <p className="text-gray-900 font-semibold">
                    {expert.price}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenChat(expert)}
                    className="py-3 border-2 border-green-600 text-green-600 rounded-xl font-medium hover:bg-green-50 transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Message
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCall(expert)}
                    className="py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredExperts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No experts found matching your filters
            </p>

            <button
              type="button"
              onClick={() => {
                setSelectedLocation("all");
                setSelectedSpecialty("all");
              }}
              className="mt-4 text-green-600 font-semibold hover:text-green-700"
            >
              Clear Filters
            </button>
          </div>
        )}

        <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">
            💡 Why Consult an Expert?
          </h3>

          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Get personalized advice for your farm</span>
            </li>

            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Solve complex problems quickly</span>
            </li>

            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Learn best practices from professionals</span>
            </li>
          </ul>
        </div>
      </div>

      <ChatModal
        open={showChatModal}
        onClose={() => setShowChatModal(false)}
        recipientName={selectedExpert?.name || "Expert"}
        recipientType="expert"
        subtitle={selectedExpert?.specialty}
        avatarUrl={selectedExpert?.image}
        initialMessages={
          selectedExpert
            ? [
                {
                  from: "them",
                  text: `Hello! I'm ${selectedExpert.name}, ${selectedExpert.specialty} specialist. How can I help you today?`,
                  time: "Now",
                },
              ]
            : []
        }
        autoReply="Thank you for your message. I'll get back to you with detailed advice shortly."
        storageKey={selectedExpert ? `expert-chat-${selectedExpert.id}` : undefined}
      />
    </div>
  );
}