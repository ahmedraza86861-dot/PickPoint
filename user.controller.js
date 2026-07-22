const UserModel = require('./User.model');
const SavedAddressModel = require('./SavedAddress.model');
const { success, failure } = require('./response.util');

async function getProfile(req, res, next) {
  try {
    const user = await UserModel.findById(req.user.id);
    if (!user) return failure(res, 'User not found', 404);

    const addresses = await SavedAddressModel.getAddressesForUser(user.id);
    return success(res, {
      id: user.id, name: user.name, phone: user.phone, email: user.email,
      role: user.role, language_pref: user.language_pref,
      saved_addresses: addresses,
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, email, language_pref } = req.body;
    const updated = await UserModel.updateProfile(req.user.id, { name, email, language_pref });
    return success(res, { updated: true, user: updated });
  } catch (err) {
    next(err);
  }
}

async function addSavedAddress(req, res, next) {
  try {
    const { label, address, lat, lng } = req.body;
    const saved = await SavedAddressModel.addAddress(req.user.id, { label, address, lat, lng });
    return success(res, saved, 201);
  } catch (err) {
    next(err);
  }
}

async function deleteSavedAddress(req, res, next) {
  try {
    await SavedAddressModel.deleteAddress(req.user.id, req.params.id);
    return success(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile, addSavedAddress, deleteSavedAddress };
