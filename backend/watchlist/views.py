import hmac

from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Title
from .serializers import TitleSerializer


def _denied(request):
    """
    The page is public, so every request carries the shared household passcode in
    X-Watchlist-Key. Returns an error Response when it is missing or wrong.
    """
    expected = settings.WATCHLIST_PASSCODE
    if not expected:
        return Response({'error': 'Watchlist is not configured.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    given = request.headers.get('X-Watchlist-Key', '')
    if not hmac.compare_digest(given.encode(), expected.encode()):
        return Response({'error': 'Wrong passcode.'}, status=status.HTTP_403_FORBIDDEN)
    return None


@api_view(['GET', 'POST'])
def titles(request):
    if (denied := _denied(request)):
        return denied

    if request.method == 'GET':
        return Response(TitleSerializer(Title.objects.all(), many=True).data)

    # Accepts one title or a list of them (the page's "Fill empty nights" sends a list)
    serializer = TitleSerializer(data=request.data, many=isinstance(request.data, list))
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH', 'DELETE'])
def title_detail(request, pk):
    if (denied := _denied(request)):
        return denied

    try:
        title = Title.objects.get(pk=pk)
    except Title.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        title.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = TitleSerializer(title, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
