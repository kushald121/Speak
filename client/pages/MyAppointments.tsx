
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface Booking {
    id: number;
    counselor_name: string;
    start_time: string;
    end_time: string;
}

export default function MyAppointments() {
    const { pseudoId } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!pseudoId) {
            toast.error('Please log in to view your appointments.');
            navigate('/login');
            return;
        }

        const fetchAppointments = async () => {
            try {
                const response = await fetch(`/api/booking/my-appointments?userPseudoId=${pseudoId}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch appointments.');
                }
                const data = await response.json();
                setBookings(data.bookings);
            } catch (error) {
                toast.error(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAppointments();
    }, [pseudoId, navigate]);

    const handleCancelBooking = async (bookingId: number) => {
        if (!pseudoId) return;

        if (!confirm('Are you sure you want to cancel this appointment?')) {
            return;
        }

        try {
            const response = await fetch(`/api/booking/cancel/${bookingId}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userPseudoId: pseudoId })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to cancel booking.');
            }

            toast.success('Appointment cancelled successfully.');
            setBookings(bookings.filter(b => b.id !== bookingId)); // Optimistically update UI

        } catch (error) {
            toast.error(error.message);
        }
    };

    if (loading) {
        return <div className="container py-8">Loading appointments...</div>;
    }

    return (
        <div className="container py-8 space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">My Appointments</h1>

            {bookings.length > 0 ? (
                <div className="space-y-4">
                    {bookings.map(booking => (
                        <Card key={booking.id}>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-center">
                                    <span>Session with {booking.counselor_name}</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">{new Date(booking.start_time).toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p className="text-muted-foreground">
                                        {new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <Button variant="destructive" onClick={() => handleCancelBooking(booking.id)}>Cancel</Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <p className="text-muted-foreground">You have no upcoming appointments.</p>
            )}
        </div>
    );
}
