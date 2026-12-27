const axios = require('axios');
const Resource = require('../models/Resource');
const Booking = require('../models/Booking');

const isImageUrl = (url) => /\.(jpe?g|png|gif|webp|bmp|svg)(\?.*)?$/.test(url);

const tryHeadImage = async (url) => {
  try {
    const response = await axios.head(url, { maxRedirects: 5, timeout: 5000 });
    const contentType = response.headers['content-type'] || '';
    if (contentType.startsWith('image/')) {
      return url;
    }
  } catch (error) {
    return null;
  }
  return null;
};

const normalizeImageUrl = async (src) => {
  if (!src) return null;
  if (isImageUrl(src)) return src;

  // Direct conversion for known hosts
  if (src.includes('ibb.co')) {
    const withoutProtocol = src.replace(/^https?:\/\//, '');
    const parts = withoutProtocol.split('/');
    const code = parts[1] || parts[0];
    if (code) {
      const candidate = `https://i.ibb.co/${code}.jpg`;
      const ok = await tryHeadImage(candidate);
      if (ok) return candidate;
    }
  }

  try {
    const page = await axios.get(src, { maxRedirects: 5, timeout: 5000 });
    const html = page.data;
    const ogMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["'][^>]*>/i);
    if (ogMatch && ogMatch[1]) {
      if (await tryHeadImage(ogMatch[1])) return ogMatch[1];
    }
    const imgMatch = html.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/i);
    if (imgMatch && imgMatch[1]) {
      const normalized = imgMatch[1].startsWith('http') ? imgMatch[1] : new URL(imgMatch[1], src).toString();
      if (await tryHeadImage(normalized)) return normalized;
    }
  } catch (error) {
    // ignore and fallback
  }

  // last resort fallback
  return 'https://picsum.photos/1200/400?random=fallback';
};

exports.createResource = async (req, res) => {
  try {
    const resource = new Resource(req.body);
    await resource.save();
    res.json(resource);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

exports.getResources = async (req, res) => {
  const { type } = req.query;
  const query = type ? { type } : {};
  const resources = await Resource.find(query).populate('bookings');

  const defaultImages = {
    'Quantum Theatre': 'https://picsum.photos/id/1015/1200/400',
    'SDC Hall': 'https://picsum.photos/id/1016/1200/400',
    'Core Space': 'https://picsum.photos/id/1018/1200/400'
  };

  const resourcesWithStatus = await Promise.all(resources.map(async r => {
    const rawImageUrl = r.imageUrl || defaultImages[r.name] || 'https://picsum.photos/1200/400?random=fallback';
    const safeImageUrl = await normalizeImageUrl(rawImageUrl);
    const currentBookings = await Booking.find({
      resourceId: r._id,
      status: { $ne: 'cancelled' },
      startTime: { $gte: new Date(new Date().setHours(0,0,0,0)) }
    });
    const todayBookings = currentBookings.filter(b => b.endTime > new Date());
    return {
      ...r._doc,
      imageUrl: safeImageUrl,
      isBooked: todayBookings.length > 0,
      bookings: todayBookings.map(b => ({
startTime: b.startTime.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }),
        endTime: b.endTime.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
      }))
    };
  }));

  console.log('[ADMIN] getResources returning:', resourcesWithStatus.length, 'resources');
  res.json(resourcesWithStatus);
};

exports.deleteResource = async (req, res) => {
  await Resource.findByIdAndDelete(req.params.id);
  res.json({ msg: 'Deleted' });
};

exports.updateResource = async (req, res) => {
  const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(resource);
};

exports.getAnalytics = async (req, res) => {
  try {
    const monthAgo = new Date(Date.now() - 30*24*60*60*1000);
    const bookings = await Booking.find({ startTime: { $gte: monthAgo }, status: { $ne: 'cancelled' } });

    const usageByResource = {};
    const peakHours = {};
    bookings.forEach(b => {
      const resId = b.resourceId.toString();
      usageByResource[resId] = (usageByResource[resId] || 0) + 1;
      const hour = b.startTime.getHours();
      peakHours[hour] = (peakHours[hour] || 0) + 1;
    });

    const topResources = Object.entries(usageByResource).sort((a,b) => b[1]-a[1]).slice(0,5);
    const peak = Object.entries(peakHours).sort((a,b) => b[1]-a[1])[0];

    // Simple forecast: avg daily * 1.1
    const avgDaily = bookings.length / 30;
    const forecast = avgDaily * 1.1;

    res.json({ topResources, peakHour: peak, forecast });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
