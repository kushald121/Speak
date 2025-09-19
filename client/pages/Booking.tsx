
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAuth } from '@/contexts/AuthContext';

interface Counselor {
    id: number;
    name: string;
    specializations: string[];
    score: number;
}

interface Availability {
    id: number;
    start_time: string;
    end_time: string;
}

export default function Booking() {
    const location = useLocation();
    const navigate = useNavigate();
    const { pseudoId } = useAuth();
    const [matches, setMatches] = useState<Counselor[]>([]);
    const [availability, setAvailability] = useState<Record<number, Availability[]>>({});
    const [loading, setLoading] = useState(true);
    const assessmentResult = location.state?.assessmentResult;

    useEffect(() => {
        if (!assessmentResult) {
            toast.error('No assessment data found. Please complete the assessment first.');
            navigate('/assessment');
            return;
        }

        const fetchMatches = async () => {
            try {
                const response = await fetch('/api/booking/find-matches', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ assessmentResult }),
                });

                if (!response.ok) {
                    throw new Error('Failed to find matches.');
                }

                const data = await response.json();
                setMatches(data.matches);
            } catch (error) {
                toast.error(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, [assessmentResult, navigate]);

    const fetchAvailability = async (counselorId: number) => {
        if (availability[counselorId]) return; // Already fetched

        try {
            const response = await fetch(`/api/booking/availability/${counselorId}`);
            if (!response.ok) {
                throw new Error('Failed to fetch availability.');
            }
            const data = await response.json();
            setAvailability(prev => ({ ...prev, [counselorId]: data.availability }));
        } catch (error) {
            toast.error(error.message);
        }
    };

    const handleSelectSlot = async (counselor: Counselor, slot: Availability) => {
        if (!pseudoId) {
            toast.error('You must be logged in to book an appointment.');
            navigate('/login');
            return;
        }

        try {
            const response = await fetch('/api/booking/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userPseudoId: pseudoId,
                    counselorId: counselor.id,
                    availabilityId: slot.id
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to confirm booking.');
            }

            toast.success('Your appointment has been booked!');
            navigate('/my-appointments');

        } catch (error) {
            toast.error(error.message);
        }
    };

    if (loading) {
        return <div className="container py-8">Loading matches...</div>;
    }

    return (
        <div className="container py-8 space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Book Your Session</h1>
            <p className="text-lg text-muted-foreground">We found the best counselors for you. Choose a time that works for you.</p>

            <div className="space-y-4">
                {matches.map(counselor => (
                    <Card key={counselor.id}>
                        <CardHeader>
                            <CardTitle className="flex justify-between items-center">
                                <span>{counselor.name}</span>
                                <Badge>{`Match Score: ${counselor.score.toFixed(0)}%`}</Badge>
                            </CardTitle>
                            <div className="flex flex-wrap gap-2 pt-2">
                                {counselor.specializations.map(spec => (
                                    <Badge key={spec} variant="secondary">{spec}</Badge>
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible onValueChange={() => fetchAvailability(counselor.id)}>
                                <AccordionItem value="item-1">
                                    <AccordionTrigger>View Available Slots</AccordionTrigger>
                                    <AccordionContent className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-4">
                                        {availability[counselor.id]?.length > 0 ? (
                                            availability[counselor.id].map(slot => (
                                                <Button 
                                                    key={slot.id} 
                                                    variant="outline"
                                                    onClick={() => handleSelectSlot(counselor, slot)}
                                                >
                                                    {new Date(slot.start_time).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </Button>
                                            ))
                                        ) : (
                                            <p className="text-muted-foreground">No available slots.</p>
                                        )}
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
