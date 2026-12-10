from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    """
    Permet l'accès uniquement aux utilisateurs avec le rôle admin.
    """

    def has_permission(self, request, view):
        return (
            request.user is not None
            and request.user.is_authenticated
            and request.user.is_admin()
        )


class IsResponsableSalle(permissions.BasePermission):
    """
    Permet l'accès aux utilisateurs avec le rôle responsable de salle.
    """

    def has_permission(self, request, view):
        return (
            request.user is not None
            and request.user.is_authenticated
            and request.user.is_responsable_salle()
        )


class IsTechnicien(permissions.BasePermission):
    """
    Permet l'accès aux utilisateurs avec le rôle technicien.
    """

    def has_permission(self, request, view):
        return (
            request.user is not None
            and request.user.is_authenticated
            and request.user.is_technicien()
        )


class IsUtilisateur(permissions.BasePermission):
    """
    Permet l'accès aux utilisateurs avec le rôle utilisateur.
    """

    def has_permission(self, request, view):
        return (
            request.user is not None
            and request.user.is_authenticated
            and request.user.is_utilisateur()
        )


class IsStaffOrAdmin(permissions.BasePermission):
    """
    Permet à tout utilisateur connecté avec staff.
    """

    def has_permission(self, request, view):
        return (
            request.user is not None
            and request.user.is_authenticated
            and request.user.is_staff
        )


class IsSuperUser(permissions.BasePermission):
    """
    Permet uniquement aux superutilisateurs.
    """

    def has_permission(self, request, view):
        return (
            request.user is not None
            and request.user.is_authenticated
            and request.user.is_superuser
        )


class IsAccountOwnerOrAdmin(permissions.BasePermission):
    """
    Permet à l'utilisateur propriétaire ou à un admin.
    """

    def has_object_permission(self, request, view, obj):
        return (
            request.user.is_admin()
            or obj.id == request.user.id
        )


class IsAccountOwner(permissions.BasePermission):
    """
    Permet uniquement à l'utilisateur propriétaire.
    """

    def has_object_permission(self, request, view, obj):
        return obj.id == request.user.id


class IsArchivedObject(permissions.BasePermission):
    """
    Vérifie si un objet est archivé.
    """

    def has_object_permission(self, request, view, obj):
        return obj.is_archived


class IsNotArchivedObject(permissions.BasePermission):
    """
    Vérifie si un objet n'est pas archivé.
    """

    def has_object_permission(self, request, view, obj):
        return not obj.is_archived


class IsBookmarked(permissions.BasePermission):
    """
    Vérifie si l'objet est dans les favoris de l'utilisateur.
    """

    def has_object_permission(self, request, view, obj):
        return obj in request.user.bookmarks.all()
